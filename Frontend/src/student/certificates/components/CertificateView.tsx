
import { Award } from "lucide-react";

import type { StudentCertificate } from "../services/certificates.service";

import "./CertificateView.css";

interface CertificateViewProps {
    certificate: StudentCertificate;
}

const SCHOOL_NAME = "DEBRE MARKOS UNIVERSITY";
const SCHOOL_LOGO = "/images/school-logo.jpg";

function CertificateView({ certificate }: CertificateViewProps) {
    const issueDate = new Date(certificate.issue_date).toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );

    // Get the student's full name.
    const studentName =
        certificate.student_name?.trim() ||
        certificate.student_email ||
        "Student Name Not Available";

    // Calculate and format achievement percentage.
    const achievementPercentage =
        certificate.achievement_percentage !== null &&
        certificate.achievement_percentage !== undefined
            ? Number(certificate.achievement_percentage).toFixed(2)
            : null;

    return (
        <div className="certificate-view">

            {/* University information */}
            <div className="certificate-view-header">
                <img
                    src={SCHOOL_LOGO}
                    alt="Debre Markos University Logo"
                />

                <h2>{SCHOOL_NAME}</h2>

                <p>OFFICIAL CERTIFICATE OF COMPLETION</p>
            </div>

            {/* Award icon */}
            <div className="certificate-view-award">
                <Award size={55} />
            </div>

            {/* Certificate title */}
            <h1>Certificate of Achievement</h1>

            <p className="certificate-view-description">
                This certificate is proudly presented to
            </p>

            {/* Student name */}
            <h2 className="certificate-view-student-name">
                {studentName}
            </h2>

            <p className="certificate-view-description">
                In recognition of successful completion of the following course.
            </p>

            {/* Course information */}
            <h2 className="certificate-view-course">
                {certificate.course_title}
            </h2>

            <p className="certificate-view-course-code">
                Course Code: {certificate.course_code}
            </p>

            {/* Student achievement percentage */}
            {achievementPercentage !== null && (
                <div className="certificate-view-achievement">
                    <Award size={20} />

                    <span>Achievement:</span>

                    <strong>
                        {achievementPercentage}%
                    </strong>
                </div>
            )}

            {/* Certificate details */}
            <div className="certificate-view-details">
                <div>
                    <span>Certificate Number</span>

                    <strong>
                        {certificate.certificate_code}
                    </strong>
                </div>

                <div>
                    <span>Issue Date</span>

                    <strong>
                        {issueDate}
                    </strong>
                </div>
            </div>

            {/* Authorized signature */}
            <div className="certificate-view-signature">
                <div className="certificate-view-signature-line"></div>

                <strong>Authorized Signature</strong>

                <p>{SCHOOL_NAME}</p>
            </div>

            {/* Certificate ID */}
            <div className="certificate-view-footer">
                Certificate ID: {certificate.certificate_id}
            </div>

        </div>
    );
}

export default CertificateView;
