
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Printer } from "lucide-react";

import CertificateView from "../components/CertificateView";
import StudentLayout from "../../components/StudentLayout";

import {
    getStudentCertificateById,
    type StudentCertificate
} from "../services/certificates.service";

import "./CertificateDetailsPage.css";

function CertificateDetailsPage() {
    const { id } = useParams<{ id: string }>();

    const [certificate, setCertificate] =
        useState<StudentCertificate | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCertificate = async () => {
            if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                setError("Invalid certificate ID.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const data = await getStudentCertificateById(Number(id));
                setCertificate(data);
            } catch (err) {
                console.error("Failed to load certificate:", err);
                setError("Unable to load certificate. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        void loadCertificate();
    }, [id]);

    const handleDownload = () => {
        if (!certificate || certificate.status !== "issued") {
            return;
        }

        if (certificate.certificate_url) {
            window.open(
                certificate.certificate_url,
                "_blank",
                "noopener,noreferrer"
            );
            return;
        }

        window.print();
    };

    if (loading) {
        return (
            <StudentLayout>
                <div className="certificate-details-loading">
                    Loading certificate...
                </div>
            </StudentLayout>
        );
    }

    if (error || !certificate) {
        return (
            <StudentLayout>
                <div className="certificate-details-error">
                    <h2>Certificate Not Available</h2>
                    <p>{error || "Certificate could not be found."}</p>

                    <Link
                        to="/student/certificates"
                        className="certificate-back-link"
                    >
                        <ArrowLeft size={18} />
                        Back to Certificates
                    </Link>
                </div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout>
            <div className="certificate-details-page">

                {/* Page navigation and heading */}
                <div className="certificate-details-header">
                    <Link
                        to="/student/certificates"
                        className="certificate-back-link"
                    >
                        <ArrowLeft size={18} />
                        Back to Certificates
                    </Link>

                    <h1>Certificate Details</h1>

                    <p>
                        View, download, or print your course completion
                        certificate.
                    </p>
                </div>

                {/* Render the certificate only once */}
                <div className="certificate-details-content">
                    <CertificateView certificate={certificate} />
                </div>

                {/* Certificate actions */}
                <div className="certificate-details-actions">
                    <button
                        type="button"
                        onClick={handleDownload}
                        disabled={certificate.status !== "issued"}
                    >
                        <Download size={18} />
                        Download / Save as PDF
                    </button>

                    <button
                        type="button"
                        className="certificate-print-button"
                        onClick={() => window.print()}
                        disabled={certificate.status !== "issued"}
                    >
                        <Printer size={18} />
                        Print Certificate
                    </button>
                </div>

                <p className="certificate-details-notice">
                    This certificate is generated from your university
                    certificate record. It is a printable layout, not an
                    officially signed PDF unless an approved university
                    certificate file is provided.
                </p>

            </div>
        </StudentLayout>
    );
}

export default CertificateDetailsPage;
