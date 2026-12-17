
import { Link } from "react-router-dom";
import { Award, Eye, CalendarDays } from "lucide-react";

import type { StudentCertificate } from "../services/certificates.service";

import "./CertificateCard.css";

interface CertificateCardProps {
    certificate: StudentCertificate;
}

function CertificateCard({ certificate }: CertificateCardProps) {
    const issueDate = new Date(certificate.issue_date).toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );

    return (
        <div className="certificate-card">

            <div className="certificate-card-top">
                <div className="certificate-card-icon">
                    <Award size={30} />
                </div>

                <span className={`certificate-card-status ${certificate.status}`}>
                    {certificate.status}
                </span>
            </div>

            <div className="certificate-card-content">
                <h3>{certificate.course_title}</h3>

                <p className="certificate-card-course-code">
                    Course Code: {certificate.course_code}
                </p>

                <div className="certificate-card-information">
                    <div>
                        <Award size={16} />
                        <span>
                            Certificate: {certificate.certificate_code}
                        </span>
                    </div>

                    <div>
                        <CalendarDays size={16} />
                        <span>Issued: {issueDate}</span>
                    </div>
                </div>
            </div>

            <div className="certificate-card-footer">
                <Link
                    to={`/student/certificates/${certificate.certificate_id}`}
                    className={`certificate-card-view-button ${
                        certificate.status !== "issued" ? "disabled" : ""
                    }`}
                    aria-disabled={certificate.status !== "issued"}
                    onClick={(event) => {
                        if (certificate.status !== "issued") {
                            event.preventDefault();
                        }
                    }}
                >
                    <Eye size={17} />
                    View Certificate
                </Link>
            </div>

        </div>
    );
}

export default CertificateCard;
