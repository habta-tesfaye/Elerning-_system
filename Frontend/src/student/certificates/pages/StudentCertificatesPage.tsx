
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Award,
    CalendarDays,
    Download,
    Eye,
    RefreshCw,
    ShieldCheck
} from "lucide-react";

import {
    getStudentCertificates,
    type StudentCertificate
} from "../services/certificates.service";

import "./StudentCertificatesPage.css";

const SCHOOL_NAME = "DEBRE MARKOS UNIVERSITY";
const SCHOOL_SUBTITLE = "Excellence in Education";
const SCHOOL_LOGO = "/images/school-logo.jpg";
const FALLBACK_LOGO = "/images/school-logo.png";

function formatDate(date: string): string {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return date;
    }

    return parsedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function getStudentName(certificate: StudentCertificate): string {
    return (
        certificate.student_name?.trim() ||
        certificate.student_email ||
        "Student Name Not Available"
    );
}

function handleLogoError(
    event: React.SyntheticEvent<HTMLImageElement>
) {
    const image = event.currentTarget;

    if (image.src.endsWith("school-logo.jpg")) {
        image.src = FALLBACK_LOGO;
    } else {
        image.style.display = "none";
    }
}

function printCertificate(certificate: StudentCertificate) {
    if (certificate.status !== "issued") return;

    if (certificate.certificate_url) {
        window.open(
            certificate.certificate_url,
            "_blank",
            "noopener,noreferrer"
        );
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print your certificate.");
        return;
    }

    const escapeHTML = (value: string) =>
        value.replace(/[&<>"']/g, (character) => {
            const entities: Record<string, string> = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };
            return entities[character];
        });

    const studentName = escapeHTML(getStudentName(certificate));
    const courseTitle = escapeHTML(certificate.course_title);
    const courseCode = escapeHTML(certificate.course_code);
    const certificateCode = escapeHTML(certificate.certificate_code);
    const issueDate = escapeHTML(formatDate(certificate.issue_date));
    const schoolName = escapeHTML(SCHOOL_NAME);
    const logoPath = new URL(SCHOOL_LOGO, window.location.origin).href;
    const fallbackLogoPath = new URL(FALLBACK_LOGO, window.location.origin).href;

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Certificate - ${studentName}</title>
            <style>
                * { box-sizing: border-box; }

                @page {
                    size: A4 landscape;
                    margin: 8mm;
                }

                body {
                    margin: 0;
                    color: #142b4a;
                    font-family: Georgia, "Times New Roman", serif;
                }

                .certificate {
                    width: 100%;
                    height: 190mm;
                    padding: 12mm 18mm;
                    border: 8px double #bd9a3c;
                    outline: 2px solid #142b4a;
                    outline-offset: -15px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    overflow: hidden;
                    print-color-adjust: exact;
                    -webkit-print-color-adjust: exact;
                }

                .logo {
                    width: 85px;
                    height: 85px;
                    object-fit: contain;
                    margin-bottom: 10px;
                }

                .school {
                    font: 800 25px Arial, sans-serif;
                    letter-spacing: 2px;
                }

                .school-subtitle {
                    margin: 7px 0 15px;
                    color: #a7832e;
                    font: bold 12px Arial, sans-serif;
                    letter-spacing: 3px;
                }

                .award {
                    color: #bd9a3c;
                    font-size: 38px;
                }

                h1 {
                    margin: 8px 0;
                    color: #bd9a3c;
                    font-size: 40px;
                    letter-spacing: 5px;
                }

                .label {
                    font: bold 12px Arial, sans-serif;
                    letter-spacing: 4px;
                }

                .presented {
                    margin: 18px 0 10px;
                    color: #64748b;
                    font: 16px Arial, sans-serif;
                }

                .student {
                    width: 75%;
                    padding-bottom: 12px;
                    border-bottom: 2px solid #bd9a3c;
                    font-size: 32px;
                    overflow-wrap: anywhere;
                }

                .course {
                    margin: 15px 0 8px;
                    color: #a7832e;
                    font-size: 27px;
                }

                .course-code {
                    color: #64748b;
                    font: 13px Arial, sans-serif;
                }

                .information {
                    display: flex;
                    justify-content: center;
                    gap: 65px;
                    margin-top: 25px;
                    padding: 15px 25px;
                    border-top: 1px solid #d9c27d;
                    border-bottom: 1px solid #d9c27d;
                    font-family: Arial, sans-serif;
                }

                .information div {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .information span {
                    color: #64748b;
                    font-size: 10px;
                    font-weight: bold;
                    letter-spacing: 1px;
                }

                .information strong {
                    font-size: 13px;
                }

                .signature {
                    width: 190px;
                    margin-top: 28px;
                    padding-top: 9px;
                    border-top: 1px solid #142b4a;
                    font: bold 12px Arial, sans-serif;
                }

                .footer {
                    margin-top: 15px;
                    color: #64748b;
                    font: 10px Arial, sans-serif;
                }
            </style>
        </head>
        <body>
            <div class="certificate">
                <img
                    class="logo"
                    src="${logoPath}"
                    alt="University Logo"
                    onerror="this.onerror=null;this.src='${fallbackLogoPath}'"
                >

                <div class="school">${schoolName}</div>
                <div class="school-subtitle">${escapeHTML(SCHOOL_SUBTITLE)}</div>

                <div class="award">🏅</div>
                <h1>CERTIFICATE</h1>
                <div class="label">OF COURSE COMPLETION</div>

                <p class="presented">Proudly awarded to</p>
                <h2 class="student">${studentName}</h2>

                <div class="course">${courseTitle}</div>
                <div class="course-code">Course Code: ${courseCode}</div>

                <div class="information">
                    <div>
                        <span>CERTIFICATE NUMBER</span>
                        <strong>${certificateCode}</strong>
                    </div>
                    <div>
                        <span>ISSUE DATE</span>
                        <strong>${issueDate}</strong>
                    </div>
                </div>

                <div class="signature">Authorized Signature</div>
                <div class="footer">
                    ${schoolName} · Certificate ID: ${certificate.certificate_id}
                </div>
            </div>

            <script>
                window.onload = function () {
                    window.print();
                };
            </script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

function StudentCertificatesPage() {
    const [certificates, setCertificates] = useState<StudentCertificate[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadCertificates = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError(null);

            const response = await getStudentCertificates();
            setCertificates(response);
        } catch (err: unknown) {
            console.error("Load certificates error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load your certificates."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void loadCertificates();
    }, [loadCertificates]);

    const issuedCertificates = certificates.filter(
        (certificate) => certificate.status === "issued"
    );

    const revokedCertificates = certificates.filter(
        (certificate) => certificate.status === "revoked"
    );

    return (
        <div className="student-certificates-page">
            <div className="certificates-header">
                <div>
                    <span className="certificates-subtitle">
                        ACADEMIC ACHIEVEMENTS
                    </span>
                    <h1>My Certificates</h1>
                    <p>
                        Your academic achievements from {SCHOOL_NAME}.
                    </p>
                </div>

                <button
                    type="button"
                    className="certificates-refresh"
                    onClick={() => void loadCertificates(true)}
                    disabled={loading || refreshing}
                >
                    <RefreshCw size={17} />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {!loading && !error && (
                <div className="certificates-summary">
                    <div className="certificate-summary-card">
                        <span>Total Certificates</span>
                        <strong>{certificates.length}</strong>
                    </div>
                    <div className="certificate-summary-card">
                        <span>Issued Certificates</span>
                        <strong>{issuedCertificates.length}</strong>
                    </div>
                    <div className="certificate-summary-card">
                        <span>Revoked Certificates</span>
                        <strong>{revokedCertificates.length}</strong>
                    </div>
                </div>
            )}

            {loading && (
                <div className="certificates-message">
                    <p>Loading your certificates...</p>
                </div>
            )}

            {!loading && error && (
                <div className="certificates-error">
                    <h3>Unable to Load Certificates</h3>
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={() => void loadCertificates()}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && (
                <section className="certificates-list">
                    <div className="certificates-section-heading">
                        <div>
                            <h2>My Achievements</h2>
                            <p>Your earned course certificates</p>
                        </div>
                        <span>{issuedCertificates.length} issued</span>
                    </div>

                    {certificates.length === 0 ? (
                        <div className="certificates-empty">
                            <div className="certificate-empty-icon">
                                <Award size={42} />
                            </div>
                            <h2>No Certificates Yet</h2>
                            <p>
                                Complete your courses and meet the certificate
                                requirements to receive your achievements here.
                            </p>
                        </div>
                    ) : (
                        <div className="certificates-grid">
                            {certificates.map((certificate) => (
                                <article
                                    className="certificate-card"
                                    key={certificate.certificate_id}
                                >
                                    <div className="certificate-single">
                                        <div className="certificate-single-inner">
                                            <div className="certificate-brand">
                                                <img
                                                    className="certificate-logo-image"
                                                    src={SCHOOL_LOGO}
                                                    alt="Debre Markos University Logo"
                                                    onError={handleLogoError}
                                                />

                                                <h2>{SCHOOL_NAME}</h2>
                                                <p>{SCHOOL_SUBTITLE}</p>
                                                <span className="certificate-official">
                                                    OFFICIAL CERTIFICATE OF COMPLETION
                                                </span>
                                            </div>

                                            <div className="certificate-main">
                                                <div className="certificate-award">
                                                    <Award size={38} />
                                                </div>

                                                <h1>CERTIFICATE</h1>
                                                <p className="certificate-main-subtitle">
                                                    OF COURSE COMPLETION
                                                </p>

                                                <p className="certificate-presented">
                                                    Proudly awarded to
                                                </p>

                                                <h2 className="certificate-recipient">
                                                    {getStudentName(certificate)}
                                                </h2>

                                                <p className="certificate-recognition">
                                                    In recognition of successfully completing
                                                </p>

                                                <h3 className="certificate-course-name">
                                                    {certificate.course_title}
                                                </h3>

                                                <p className="certificate-achievement">
                                                    Certificate of Achievement
                                                </p>
                                            </div>

                                            <div className="certificate-info">
                                                <div>
                                                    <ShieldCheck size={18} />
                                                    <span>Certificate No.</span>
                                                    <strong>{certificate.certificate_code}</strong>
                                                </div>
                                                <div>
                                                    <Award size={18} />
                                                    <span>Course Code</span>
                                                    <strong>{certificate.course_code}</strong>
                                                </div>
                                                <div>
                                                    <CalendarDays size={18} />
                                                    <span>Issue Date</span>
                                                    <strong>{formatDate(certificate.issue_date)}</strong>
                                                </div>
                                            </div>

                                            <div className="certificate-signature">
                                                <span></span>
                                                <strong>Authorized Signature</strong>
                                                <small>{SCHOOL_NAME}</small>
                                            </div>

                                            <div className="certificate-number-footer">
                                                Certificate ID: {certificate.certificate_id}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="certificate-card-actions">
                                        <span
                                            className={
                                                certificate.status === "issued"
                                                    ? "certificate-status issued"
                                                    : "certificate-status revoked"
                                            }
                                        >
                                            {certificate.status}
                                        </span>

                                        {certificate.status === "issued" && (
                                            <>
                                                <Link
                                                    to={`/student/certificates/${certificate.certificate_id}`}
                                                    className="certificate-view-button"
                                                >
                                                    <Eye size={17} />
                                                    View Certificate
                                                </Link>

                                                <button
                                                    type="button"
                                                    className="certificate-download"
                                                    onClick={() => printCertificate(certificate)}
                                                >
                                                    <Download size={17} />
                                                    Download / Print
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default StudentCertificatesPage;
