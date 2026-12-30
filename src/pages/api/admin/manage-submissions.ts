import type { APIRoute } from 'astro';
import { and, desc, eq, like } from 'drizzle-orm';
import { entryBalanceCents } from '../../../constants/entryFee';
import { getDb } from '../../../db/index';
import { categories, contests, submissions } from '../../../db/schema';
import { authenticateAdmin } from '../../../server/authenticateRequest';
import {
  type ClerkProfile,
  fetchClerkProfilesByEmail,
} from '../../../server/clerkProfiles';
import {
  getCategoryCountByUser,
  getPaidCentsByUser,
  getPaymentSourceByUser,
} from '../../../server/paymentService';
import type {
  AdminSubmission,
  SubmissionListResponse,
} from '../../../types/api';

export const prerender = false;

// GET: List all submissions with filtering and pagination
export const GET: APIRoute = async ({ request, locals }) => {
  console.log('[manage-submissions] Processing submission list request');

  const D1Database = locals.runtime.env.DB;
  const clerkSecretKey = locals.runtime.env.CLERK_SECRET_KEY;

  if (!D1Database) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Database not available',
      }),
      { status: 500 }
    );
  }

  const db = getDb(D1Database);

  try {
    // Step 1: Admin Authentication Check (returns 404 if not admin)
    const authRequestClone = request.clone() as typeof request;
    const { isAuthenticated, isAdmin, unauthenticatedResponse } =
      await authenticateAdmin(authRequestClone, locals);

    if (!isAuthenticated || !isAdmin) {
      return unauthenticatedResponse();
    }

    // Step 2: Parse query parameters for filtering
    const url = new URL(request.url);
    const contestId = url.searchParams.get('contestId');
    const categoryId = url.searchParams.get('categoryId');
    const userEmail = url.searchParams.get('userEmail');
    const search = url.searchParams.get('search');
    const limit = parseInt(url.searchParams.get('limit') || '50', 10);
    const offset = parseInt(url.searchParams.get('offset') || '0', 10);

    // Require contestId
    if (!contestId) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Contest ID is required',
        }),
        { status: 400 }
      );
    }

    // Step 3: Build query with filters - contestId is always included
    const whereConditions = [eq(submissions.contestId, contestId)];

    if (categoryId) {
      whereConditions.push(eq(submissions.categoryId, categoryId));
    }

    if (userEmail) {
      whereConditions.push(eq(submissions.userEmail, userEmail));
    }

    if (search) {
      whereConditions.push(like(submissions.title, `%${search}%`));
    }

    const whereClause = and(...whereConditions);

    // Step 4: Fetch submissions with joins
    const allSubmissions = await db
      .select({
        id: submissions.id,
        title: submissions.title,
        description: submissions.description,
        r2ImageId: submissions.r2ImageId,
        userEmail: submissions.userEmail,
        uploadedAt: submissions.uploadedAt,
        contestId: submissions.contestId,
        contestName: contests.name,
        categoryId: submissions.categoryId,
        categoryName: categories.name,
        portfolio: submissions.portfolio,
        portfolioPhotoType: submissions.portfolioPhotoType,
      })
      .from(submissions)
      .innerJoin(contests, eq(submissions.contestId, contests.id))
      .innerJoin(categories, eq(submissions.categoryId, categories.id))
      .where(whereClause)
      .orderBy(desc(submissions.uploadedAt))
      .limit(limit)
      .offset(offset);

    // Step 5: Get total count for pagination
    const totalCountResult = await db
      .select({ count: submissions.id })
      .from(submissions)
      .innerJoin(contests, eq(submissions.contestId, contests.id))
      .innerJoin(categories, eq(submissions.categoryId, categories.id))
      .where(whereClause);

    const totalCount = totalCountResult.length;

    console.log(
      `[manage-submissions] Found ${allSubmissions.length} submissions (${totalCount} total)`
    );

    // Step 6: Fetch payment totals and categories entered for all users in
    // this contest. Both span the whole contest, not just this page of results
    const [paidCentsByUser, categoryCountByUser, paymentSourceByUser] =
      await Promise.all([
        getPaidCentsByUser(db, contestId),
        getCategoryCountByUser(db, contestId),
        getPaymentSourceByUser(db, contestId),
      ]);

    // Step 7: Fetch Clerk profiles, only for the entrants on this page
    let clerkProfiles = new Map<string, ClerkProfile>();
    if (clerkSecretKey) {
      clerkProfiles = await fetchClerkProfilesByEmail(
        clerkSecretKey,
        allSubmissions.map(submission => submission.userEmail)
      );
    } else {
      console.warn('[manage-submissions] Clerk secret key not available');
    }

    // Step 8: Enrich submissions with Clerk user data and payment status
    const enrichedSubmissions: AdminSubmission[] = allSubmissions.map(
      submission => {
        const profile = clerkProfiles.get(submission.userEmail.toLowerCase());
        const paidCents = paidCentsByUser.get(submission.userEmail) ?? 0;
        const balanceCents = entryBalanceCents(
          categoryCountByUser.get(submission.userEmail) ?? 0,
          paidCents
        );

        return {
          ...submission,
          firstName: profile?.firstName,
          lastName: profile?.lastName,
          userCreatedAt: profile?.createdAt,
          userLastActiveAt: profile?.lastActiveAt,
          nationality: profile?.nationality ?? null,
          paidCents,
          balanceCents,
          paymentSource: paymentSourceByUser.get(submission.userEmail) ?? null,
        };
      }
    );

    const response: SubmissionListResponse = {
      success: true,
      data: enrichedSubmissions,
      totalCount: totalCount,
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[manage-submissions] Error fetching submissions:', error);

    return new Response(
      JSON.stringify({
        success: false,
        message: 'Failed to fetch submissions',
        error: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
