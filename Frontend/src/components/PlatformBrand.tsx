
import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import api from "../services/api";
import "./PlatformBrand.css";
function PlatformBrand() {
  const [siteName, setSiteName] = useState("E-Learning");
  const [siteLogo, setSiteLogo] = useState("");
  const [logoError, setLogoError] = useState(false);

  // Load platform name and logo from Admin General Settings
  useEffect(() => {
    async function loadPlatformBrand() {
      try {
        const response = await api.get<{
          data: {
            site_name: string;
            site_logo: string;
          };
        }>("/admin/settings/public/general");

        const settings = response.data.data;

        setSiteName(settings.site_name || "E-Learning");
        setSiteLogo(settings.site_logo?.trim() || "");
        setLogoError(false);
      } catch (error) {
        console.error("Failed to load platform branding:", error);
      }
    }

    void loadPlatformBrand();
  }, []);

  // Support both full URLs and relative logo paths
  const getLogoUrl = () => {
    if (!siteLogo) return "";

    if (
      siteLogo.startsWith("http://") ||
      siteLogo.startsWith("https://") ||
      siteLogo.startsWith("data:")
    ) {
      return siteLogo;
    }

    const backendUrl = api.defaults.baseURL?.replace(/\/api\/?$/, "");

    if (siteLogo.startsWith("/")) {
      return `${backendUrl || ""}${siteLogo}`;
    }

    return `${backendUrl || ""}/${siteLogo}`;
  };

  const logoUrl = getLogoUrl();

  return (
    <div className="platform-brand">
      {logoUrl && !logoError ? (
        <img
          src={logoUrl}
          alt={`${siteName} logo`}
          className="platform-brand-logo"
          onError={() => {
            setLogoError(true);
            console.error("Platform logo could not be loaded:", logoUrl);
          }}
        />
      ) : (
        <div className="platform-brand-fallback">
          <GraduationCap size={35} />
        </div>
      )}

      <h2 className="platform-brand-name">
        {siteName}
      </h2>
    </div>
  );
}

export default PlatformBrand;
