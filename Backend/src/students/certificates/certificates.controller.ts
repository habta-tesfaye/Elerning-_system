
import type { Request, Response } from "express";

import {
    getStudentCertificates,
    getStudentCertificateById,
    getStudentCertificatesByCourse
} from "./certificates.service.js";

// Get all certificates
export const getCertificates = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const studentId = req.user!.userId;

        const certificates = await getStudentCertificates(studentId);

        res.status(200).json({
            success: true,
            message: "Student certificates loaded successfully",
            data: certificates
        });
    } catch (error) {
        console.error("Get student certificates error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load student certificates"
        });
    }
};

// Get certificates by course
export const getCertificatesByCourse = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const courseId = Number(req.params.courseId);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid course ID"
            });
            return;
        }

        const certificates = await getStudentCertificatesByCourse(
            studentId,
            courseId
        );

        res.status(200).json({
            success: true,
            message: "Course certificates loaded successfully",
            data: certificates
        });
    } catch (error) {
        console.error("Get course certificates error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load course certificates"
        });
    }
};

// Get one certificate
export const getCertificateById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const certificateId = Number(req.params.id);

        if (!Number.isInteger(certificateId) || certificateId <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid certificate ID"
            });
            return;
        }

        const certificate = await getStudentCertificateById(
            studentId,
            certificateId
        );

        res.status(200).json({
            success: true,
            message: "Certificate details loaded successfully",
            data: certificate
        });
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Certificate not found"
        ) {
            res.status(404).json({
                success: false,
                message: "Certificate not found"
            });
            return;
        }

        console.error("Get certificate details error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load certificate details"
        });
    }
};
