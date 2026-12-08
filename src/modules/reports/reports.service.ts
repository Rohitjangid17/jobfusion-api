import Application from "../applications/applications.model.ts";
import Interview from "../interviews/interviews.model.ts";
import Job from "../jobs/jobs.model.ts";
import Offer from "../offers/offers.model.ts";
import Onboarding from "../onboarding/onboarding.model.ts";
import type { HiringPipelineReportResult, ReportsActor } from "./reports.types.ts";

const groupCountsByStatus = async (groups_promise: PromiseLike<Array<{ _id: string; total: number }>>): Promise<Record<string, number>> => {
    const groups = await groups_promise;

    return Object.fromEntries(groups.map(({ _id, total }) => [_id, total]));
};

export const getHiringPipelineReport = async (actor: ReportsActor): Promise<HiringPipelineReportResult> => {
    let companyId: string | undefined;

    if (actor.role === "recruiter") {
        if (!actor.company_id) {
            return {
                success: false,
                statusCode: 403,
                message: "Recruiter is not assigned to a company"
            };
        }
        companyId = actor.company_id;
    }

    const jobs = await Job.find(companyId ? { company_id: companyId } : {}).select("_id status");
    const jobIds = jobs.map((job) => job._id);
    const applicationMatch = companyId ? { job_id: { $in: jobIds } } : {};
    const applications = await Application.find(applicationMatch).select("_id");
    const applicationIds = applications.map((application) => application._id);
    const interviewMatch = companyId ? { application_id: { $in: applicationIds } } : {};
    const offerMatch = interviewMatch;
    const onboardingMatch = companyId ? { company_id: companyId } : {};

    const [
        applicationTotal,
        applicationStatuses,
        interviewTotal,
        interviewStatuses,
        offerTotal,
        offerStatuses,
        onboardingTotal,
        onboardingStatuses,
    ] = await Promise.all([
        Application.countDocuments(applicationMatch),
        groupCountsByStatus(Application.aggregate<{ _id: string; total: number }>([{ $match: applicationMatch }, { $group: { _id: "$status", total: { $sum: 1 } } },])),
        Interview.countDocuments(interviewMatch),
        groupCountsByStatus(Interview.aggregate<{ _id: string; total: number }>([{ $match: interviewMatch }, { $group: { _id: "$status", total: { $sum: 1 } } },])),
        Offer.countDocuments(offerMatch),
        groupCountsByStatus(Offer.aggregate<{ _id: string; total: number }>([{ $match: offerMatch }, { $group: { _id: "$status", total: { $sum: 1 } } },])),
        Onboarding.countDocuments(onboardingMatch),
        groupCountsByStatus(Onboarding.aggregate<{ _id: string; total: number }>([{ $match: onboardingMatch }, { $group: { _id: "$status", total: { $sum: 1 } } },]))
    ]);

    return {
        success: true,
        message: "Hiring pipeline report fetched successfully",
        report: {
            jobs: {
                total: jobs.length,
                open: jobs.filter((job) => job.status === "open").length,
            },
            applications: {
                total: applicationTotal,
                by_status: applicationStatuses,
            },
            interviews: {
                total: interviewTotal,
                by_status: interviewStatuses,
            },
            offers: {
                total: offerTotal,
                by_status: offerStatuses,
            },
            onboarding: {
                total: onboardingTotal,
                by_status: onboardingStatuses,
            }
        }
    };
};
