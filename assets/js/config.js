/*
 * Site configuration – edit this file to customise the deployment.
 */
window.CONFIG = {
  siteTitle: "LCA–Procurement Maturity Self-Assessment",
  projectName: "ECLECTIC",
  projectUrl: "https://www.eurac.edu/en/projects/eclectic",

  /*
   * AUTHORS – the people who developed the maturity model / tool.
   * Add one entry per person; `affiliation` should match a partner name below.
   * Example: { name: "Jane Doe", affiliation: "Eurac Research", orcid: "0000-0000-0000-0000" }
   */
  // Source: Zenodo record https://doi.org/10.5281/zenodo.22211532 (creators, in order).
  authors: [
    { name: "Jonathan Edgardo Cohen", affiliation: "", orcid: "0000-0001-5252-6504" },
    { name: "Rita Garcia", affiliation: "Itecons – Institute for Research and Technological Development in Construction, Energy, Environment and Sustainability", orcid: "0000-0002-1653-8249" },
    { name: "Leonardo Rosado", affiliation: "Chalmers University of Technology", orcid: "0000-0002-1674-6785" },
    { name: "Jurgita Bruneckiene", affiliation: "Kaunas University of Technology", orcid: "0000-0002-8281-1813" },
    { name: "Lina Dagilienė", affiliation: "Kaunas University of Technology", orcid: "0000-0001-6564-7663" }
  ],

  // The published instrument this tool implements.
  citation: {
    text: "Cohen, J. E., Garcia, R., Rosado, L., Bruneckiene, J., & Dagilienė, L. (2026). Data Capability Maturity Self-Assessment for LCA-informed Green Public Procurement (v1.0). Zenodo.",
    doi: "10.5281/zenodo.22211532",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
  },

  // ECLECTIC consortium partners.
  partners: [
    { name: "Eurac Research – Institute for Renewable Energy", country: "Italy", role: "Coordinator" },
    { name: "Chalmers University of Technology", country: "Sweden" },
    { name: "City of Gothenburg", country: "Sweden" },
    { name: "University of Coimbra", country: "Portugal" },
    { name: "Polytechnic Institute of Coimbra", country: "Portugal" },
    { name: "Intermunicipal Community of the Coimbra Region (CIM Região de Coimbra)", country: "Portugal" },
    { name: "Autonomous Province of Bolzano – South Tyrol", country: "Italy" },
    { name: "Kaunas University of Technology", country: "Lithuania" }
  ],

  funding: "European Commission through the Driving Urban Transitions Partnership, Formas, FCT, LMT and MUR [Grant No. F-DUT-2022-02234]; Fundação para a Ciência e a Tecnologia [Grant Numbers: UID/6438/2025 (https://doi.org/10.54499/UID/06438/202); DUT/0009/2022 (https://doi.org/10.54499/DUT/0009/2022)].",

  /*
   * OPTIONAL – sharing results to a Google Sheet (see google-apps-script/Code.gs and the README).
   * submitUrl: the Apps Script web app URL (ends in /exec). When empty, nothing can be shared
   *            and the "Share my result" box is hidden.
   * The same URL is used by the dashboard to load shared results; it asks for the READ_KEY
   * that you set in the script, so the data is not readable without it.
   */
  submitUrl: "https://script.google.com/macros/s/AKfycbyPxgXXNEOx9se2UZIyoSDJug_G4Zq_UqLtpJ5yUoOBrd5tpDiEmkKgsi8NajtwAQ/exec",

  sharing: {
    recipient: "the ECLECTIC research team",
    purpose: "Shared results help us map how ready public bodies are to use procurement data for LCA, and where support is needed. Results are analysed for research and reported only in aggregate; individual organisations are not named in publications.",
    privacyUrl: "#/privacy" // built-in privacy page (see `privacy` below); or link to an external notice
  },

  /*
   * Privacy notice shown at #/privacy.
   * TO REVIEW with your institution's data protection officer: controller, contact and retention.
   */
  privacy: {
    lastUpdated: "27 November 2026",
    controller: "The ECLECTIC research team (ECLECTIC project, Driving Urban Transitions Partnership)",
    contactEmail: "",            // e.g. a project or institutional address for privacy requests
    contactUrl: "https://www.eurac.edu/en/projects/eclectic",
    retention: "for the duration of the research and at most five years after the end of the ECLECTIC project, after which it is deleted or fully anonymised",
    legalBasis: "scientific research carried out in the public interest (Article 6(1)(e) and Article 89 GDPR)"
  }
};
