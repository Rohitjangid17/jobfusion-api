import type { Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../auth/auth.types.ts";
import type { CreateOfferInput, OfferActor, OfferDecisionInput } from "./offers.types.ts";
import { createNewOffer, decideOfferById, getSingleOfferById, getOfferList, withdrawOfferById } from "./offers.service.ts";

export const createOffer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as OfferActor;
        const input: CreateOfferInput = req.body;
        const result = await createNewOffer(input, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(201).json({ success: true, message: "Offer created successfully", data: { offer: result.offer } });
    } catch (error) {
        next(error);
    }
};

export const getOffers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const actor = (req as AuthenticatedRequest).user as OfferActor;
        const result = await getOfferList(actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Offers fetched successfully", data: { offers: result.offers, total: result.total } });
    } catch (error) {
        next(error);
    }
};

export const getOfferById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const offerId = req.params.offerId;
        if (!offerId || Array.isArray(offerId)) {
            res.status(404).json({ success: false, message: "Offer not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as OfferActor;
        const result = await getSingleOfferById(offerId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Offer fetched successfully", data: { offer: result.offer } });
    } catch (error) {
        next(error);
    }
};

export const decideOffer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const offerId = req.params.offerId;
        if (!offerId || Array.isArray(offerId)) {
            res.status(404).json({ success: false, message: "Offer not found" });
            return;
        }

        const { id: candidateId } = (req as AuthenticatedRequest).user;
        const input: OfferDecisionInput = req.body;
        const result = await decideOfferById(offerId, input, candidateId);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: `Offer ${input.decision} successfully`, data: { offer: result.offer } });
    } catch (error) {
        next(error);
    }
};

export const withdrawOffer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const offerId = req.params.offerId;
        if (!offerId || Array.isArray(offerId)) {
            res.status(404).json({ success: false, message: "Offer not found" });
            return;
        }

        const actor = (req as AuthenticatedRequest).user as OfferActor;
        const result = await withdrawOfferById(offerId, actor);

        if (!result.success) {
            res.status(result.statusCode).json({ success: false, message: result.message });
            return;
        }

        res.status(200).json({ success: true, message: "Offer withdrawn successfully", data: { offer: result.offer } });
    } catch (error) {
        next(error);
    }
};
