/*
 * ECLECTIC – Maturity model for integrating public procurement information with LCA.
 *
 * Single source of truth for the instrument:
 *   - PHASES:      the five phases of the maturity pathway (columns of the matrix)
 *   - DIMENSIONS:  the five dimensions (row groups of the matrix)
 *   - QUESTIONS:   the 16 capability items + the overall digital readiness item (Q0)
 *
 * Each capability carries:
 *   - `options`: the questionnaire answer for levels 0–4 (what respondents read)
 *   - `matrix`:  the pathway description for phases 0–4 (from the maturity matrix)
 *
 * Edit wording here; the whole site (survey, results, pathway, dashboard) updates.
 */
window.MODEL = {
  version: "1.0",

  scale: [
    { level: 0, label: "Not implemented" },
    { level: 1, label: "Initial / ad hoc", hint: "informal, occasional, not structured" },
    { level: 2, label: "Basic / managed", hint: "some structure, but limited or partial" },
    { level: 3, label: "Integrated / systematic", hint: "consistently applied across the organization" },
    { level: 4, label: "Advanced / optimized", hint: "fully integrated, data-driven, and continuously improved" }
  ],

  phases: [
    {
      id: 0, short: "Fragmented",
      name: "Phase 0 – Fragmented / No support",
      summary: "Procurement and environmental data are scattered or missing. Decisions rely on price and individual knowledge; life cycle impacts are not considered."
    },
    {
      id: 1, short: "Local awareness",
      name: "Phase 1 – Local awareness / Internal support",
      summary: "Data are kept manually and irregularly. Basic environmental guidance (e.g., eco-labels) is known and informally considered by some people."
    },
    {
      id: 2, short: "Internal scaling",
      name: "Phase 2 – Internal scaling / Standardization",
      summary: "Structured internal systems, defined roles and internal standards. Generic LCA data and simplified scoring enter procurement as formal criteria."
    },
    {
      id: 3, short: "Integrated",
      name: "Phase 3 – Integrated / Supply chain engagement",
      summary: "Systems are integrated internally and with external sources. Supplier-specific data (e.g., EPDs) feed structured LCA or multi-criteria comparison."
    },
    {
      id: 4, short: "Systemic",
      name: "Phase 4 – Systemic decision-support and CE",
      summary: "Centralized, interoperable, automated data flows across the supply chain. LCA is embedded in decision-support systems and circular strategies."
    }
  ],

  // The overall self-rating (not part of the maturity score; compared against it).
  overall: {
    id: "Q0",
    title: "Overall digital readiness",
    question: "How would you rate your organization’s ability to use digital tools for sustainable procurement?",
    options: [
      "No digital tools",
      "Basic tools",
      "Structured but limited systems",
      "Integrated digital systems",
      "Fully digital and data-driven environment"
    ]
  },

  dimensions: [
    {
      id: "A", key: "readiness",
      name: "Data readiness",
      matrixName: "Data readiness",
      description: "The extent to which procurement and environmental data are available, structured, and usable within the organization. It captures foundational capabilities such as data storage, data scope (the type and completeness of environmental information), data collection processes, and standardization. Data readiness is a prerequisite for lifecycle-based procurement, as the availability and consistency of data determine whether environmental impacts can be quantified and compared across procurement options.",
      questions: [
        {
          id: "Q1", capability: "Data storage",
          title: "Procurement data management",
          definition: "Procurement data includes information such as purchases, suppliers, contracts, and volumes.",
          question: "How are procurement-related data managed in your organization?",
          options: [
            "Procurement data are not systematically recorded or are incomplete",
            "Data are stored manually (e.g., spreadsheets, paper records, separate files)",
            "Data are stored in a structured internal system (e.g., accounting or procurement software)",
            "Data are integrated across departments (e.g., shared systems between finance, procurement, operations)",
            "Data are centralized in a unified system and can be easily shared and analysed across the organization"
          ],
          matrix: [
            "Procurement information (purchases, suppliers) is not systematically stored. Records are fragmented across paper, emails, or individuals.",
            "Data are stored manually (e.g., spreadsheets, invoices), often inconsistently across departments (e.g., kitchen, maintenance).",
            "Data are stored in structured internal systems (e.g., accounting or procurement software), but not fully harmonized across the organization.",
            "Data are integrated across departments and stored in shared systems, enabling cross-department visibility of procurement activities.",
            "Data are centralized, standardized, and interoperable across systems, enabling easy retrieval, analysis, and sharing within and beyond the organization."
          ]
        },
        {
          id: "Q2", capability: "Data scope",
          title: "Environmental data availability",
          definition: "Environmental data refers to information about environmental impacts such as greenhouse gas emissions, energy use, water use, or waste.",
          question: "What type of environmental information is available to support procurement decisions?",
          options: [
            "No environmental information is available",
            "General guidance (e.g., eco-labels, sustainability guidelines, checklists)",
            "Standardized datasets (e.g., average emission factors, external databases)",
            "Detailed information for specific products or suppliers (e.g., environmental declarations, supplier data)",
            "Comprehensive and dynamic data covering multiple impacts across the full life cycle (e.g., emissions, resources, circularity indicators)"
          ],
          matrix: [
            "No environmental information is available to support procurement decisions.",
            "Basic information is available (e.g., eco-labels, sustainability guidelines), but not quantified.",
            "Standardized environmental datasets are used (e.g., emission factors, generic LCA data).",
            "Product- or supplier-specific environmental data are available (e.g., Environmental Product Declarations – EPDs).",
            "Comprehensive environmental data cover multiple impact categories and life cycle stages, including dynamic or updated data from suppliers."
          ]
        },
        {
          id: "Q3", capability: "Data ingestion",
          title: "Data collection process",
          definition: "Data ingestion refers to how data are collected, updated, and brought into your systems.",
          question: "How is procurement and environmental data collected and updated?",
          options: [
            "Data are not collected",
            "Data are collected manually and irregularly",
            "Data are collected regularly using defined procedures",
            "Data collection is partially automated (e.g., linked systems, digital forms, supplier submissions)",
            "Data are automatically collected and updated in real time (e.g., system integration, APIs, digital platforms)"
          ],
          matrix: [
            "No systematic data collection; information is only available retrospectively (if at all).",
            "Data are collected manually and irregularly, often for reporting purposes only.",
            "Data collection follows defined internal procedures (e.g., regular reporting), but remains manual.",
            "Data collection is partially automated (e.g., digital forms, supplier submissions, linked systems).",
            "Data are automatically collected and updated in real time through integrated systems (e.g., APIs, supplier platforms)."
          ]
        },
        {
          id: "Q4", capability: "Data standardization",
          title: "Data standardization",
          definition: "Standardization means using consistent formats, definitions, and units (e.g., same categories, same measurement methods).",
          question: "To what extent are procurement and environmental data standardized?",
          options: [
            "No common format or structure",
            "Some informal consistency, but not enforced",
            "Internal standards are defined and used within the organization",
            "Data follow recognized external standards (e.g., LCA methods, national or EU criteria)",
            "Data are fully standardized and compatible with external systems, enabling easy sharing and comparison"
          ],
          matrix: [
            "No consistent data formats or definitions; data are not comparable across departments or suppliers.",
            "Some informal consistency exists, but formats vary between users or departments.",
            "Internal standards are defined (e.g., categories, units), enabling basic comparability.",
            "Data are aligned with recognized external standards (e.g., LCA methods, EU frameworks).",
            "Data are fully standardized and interoperable, enabling seamless exchange across systems and organizations."
          ]
        }
      ]
    },
    {
      id: "B", key: "management",
      name: "Data management",
      matrixName: "Data management",
      description: "How procurement and environmental data are governed, controlled, and accessed within the organization: data governance (roles and responsibilities), data quality control, and accessibility. Effective data management ensures that data are reliable, transparent, and usable for decision-making, reducing uncertainty and enabling consistent application of environmental criteria in procurement processes.",
      questions: [
        {
          id: "Q5", capability: "Data governance",
          title: "Data governance",
          definition: "Data governance refers to rules, roles, and responsibilities for managing data.",
          question: "Are there clear rules and responsibilities for managing procurement and environmental data?",
          options: [
            "No defined roles or responsibilities",
            "Responsibilities exist but are informal or unclear",
            "Roles and procedures are defined",
            "A formal governance system is implemented and followed",
            "Governance is fully institutionalized, monitored, and regularly improved"
          ],
          matrix: [
            "No roles or responsibilities for managing procurement or environmental data.",
            "Informal responsibilities exist but are not clearly defined or documented.",
            "Roles and procedures are defined (e.g., procurement officer, sustainability lead).",
            "A formal governance structure is implemented and consistently applied.",
            "Governance is institutionalized, monitored, and continuously improved across the organization."
          ]
        },
        {
          id: "Q6", capability: "Data quality control",
          title: "Data quality control",
          definition: "Data quality control ensures that data are accurate, complete, and reliable.",
          question: "How is data quality ensured?",
          options: [
            "No quality checks",
            "Occasional manual checks",
            "Regular internal validation procedures",
            "Partially automated checks (e.g., system alerts, validation rules)",
            "Fully automated and continuous quality control processes"
          ],
          matrix: [
            "No validation of data; errors and inconsistencies are common.",
            "Occasional manual checks are performed.",
            "Systematic internal validation procedures exist (e.g., regular reviews).",
            "Quality control is partially automated (e.g., validation rules, system alerts).",
            "Fully automated and continuous quality assurance ensures high data reliability."
          ]
        },
        {
          id: "Q7", capability: "Data access",
          title: "Data access",
          definition: "Data access refers to how easily staff can find and use data when needed.",
          question: "How easily can staff access procurement and environmental data?",
          options: [
            "Data are not accessible",
            "Data are available only upon request",
            "Data are accessible internally but may require effort",
            "Data are easily accessible through systems",
            "Data are available in real time with user-friendly access (e.g., dashboards, integrated platforms)"
          ],
          matrix: [
            "Data are not accessible or cannot be retrieved when needed.",
            "Data are accessible only upon request from specific individuals.",
            "Data are accessible internally but require effort or technical knowledge.",
            "Data are easily accessible through shared systems.",
            "Data are instantly accessible through user-friendly interfaces (e.g., dashboards), enabling real-time use."
          ]
        }
      ]
    },
    {
      id: "C", key: "integration",
      name: "System integration",
      matrixName: "System integration",
      description: "The level of integration between procurement systems and both internal and external digital infrastructures: internal system integration (e.g., finance, asset management), external connectivity (e.g., suppliers, databases), and the degree of process automation. Higher integration enables seamless data exchange, reduces manual effort, and supports real-time or near-real-time decision-making.",
      questions: [
        {
          id: "Q8", capability: "Internal system integration",
          title: "Internal system integration",
          definition: "System integration means connecting different internal systems so they can share data.",
          question: "To what extent are procurement systems connected to other internal systems?",
          options: [
            "No connection between systems",
            "Data are shared manually between systems",
            "Some systems are connected",
            "Most systems are integrated",
            "All relevant systems are fully integrated and exchange data automatically"
          ],
          matrix: [
            "Procurement operates independently; no connection with other systems.",
            "Data are exchanged manually between systems (e.g., finance, inventory).",
            "Partial integration exists between some internal systems.",
            "Most internal systems are integrated, enabling coordinated processes.",
            "All relevant systems are fully integrated and exchange data automatically."
          ]
        },
        {
          id: "Q9", capability: "External system integration",
          title: "External system integration",
          definition: "External integration means connecting to systems outside your organization (e.g., suppliers, databases, platforms).",
          question: "Does your organization connect procurement systems with external tools or databases?",
          options: [
            "No connection",
            "Rare or manual interactions",
            "Partial integration with some tools or partners",
            "Regular integration with external systems (e.g., suppliers, databases)",
            "Fully connected ecosystem with continuous data exchange across organizations"
          ],
          matrix: [
            "No connection to external systems (e.g., suppliers, databases).",
            "Occasional manual interaction with external actors.",
            "Partial integration with some external tools or suppliers.",
            "Regular integration with external systems (e.g., supplier platforms, LCA databases).",
            "Fully interconnected ecosystem with continuous data exchange across organizations."
          ]
        },
        {
          id: "Q10", capability: "Automation",
          title: "Automation level",
          definition: "Automation refers to performing tasks automatically using digital systems instead of manual work.",
          question: "How automated are procurement and data processes?",
          options: [
            "Fully manual",
            "Mostly manual with some digital tools",
            "Some processes are automated",
            "Most processes are automated",
            "Fully automated and data-driven processes (e.g., decision-support tools)"
          ],
          matrix: [
            "Procurement and data processes are fully manual.",
            "Some digital tools are used, but processes remain mostly manual.",
            "Partial automation of workflows (e.g., approvals, reporting).",
            "Most processes are automated.",
            "Fully automated, real-time processes supported by decision-support tools."
          ]
        }
      ]
    },
    {
      id: "D", key: "lca",
      name: "Environmental assessment (LCA use)",
      matrixName: "EIA or LCA methods",
      description: "The extent to which environmental impacts are evaluated using lifecycle-based approaches in procurement decisions: the life cycle stages considered, the type of environmental data used (generic vs supplier-specific), and the methodological approach (qualitative judgment, simplified metrics, or full LCA). It reflects the analytical maturity of environmental assessment and its alignment with established methods for quantifying impacts across the product life cycle.",
      questions: [
        {
          id: "Q11", capability: "Life cycle scope",
          title: "Life cycle scope",
          definition: "Life cycle refers to all stages of a product or service: production, transport, use, and end-of-life (waste, recycling).",
          question: "To what extent are life cycle stages considered?",
          options: [
            "Not considered",
            "Only the purchase stage is considered",
            "Some stages are considered (e.g., use or disposal)",
            "Full life cycle is considered (cradle-to-grave)",
            "Circular perspective is applied (e.g., reuse, recycling, closed loops)"
          ],
          matrix: [
            "No life cycle thinking applied.",
            "Focus on purchase stage only (e.g., price, basic criteria).",
            "Some life cycle stages considered (e.g., use, disposal).",
            "Full life cycle considered (cradle-to-grave).",
            "Circular perspective applied (e.g., reuse, recycling, closed loops)."
          ]
        },
        {
          id: "Q12", capability: "Type of environmental data",
          title: "Type of environmental data used",
          definition: "",
          question: "What type of data is used for environmental assessment?",
          options: [
            "No data used",
            "General assumptions or guidelines",
            "Standardized datasets (average values)",
            "Supplier-specific or product-specific data",
            "Verified, real-time, and supply chain-wide data"
          ],
          matrix: [
            "No environmental data used.",
            "General assumptions or guidelines used.",
            "Standardized datasets (secondary data) used.",
            "Supplier-specific or product-specific data used.",
            "Verified, real-time, supply chain-wide data used."
          ]
        },
        {
          id: "Q13", capability: "Assessment method",
          title: "Method of environmental assessment",
          definition: "Environmental assessment methods range from simple judgment to detailed Life Cycle Assessment (LCA).",
          question: "How are environmental impacts assessed?",
          options: [
            "Not assessed",
            "Based on qualitative judgment (e.g., experience, general criteria)",
            "Simplified calculations or scoring methods",
            "Structured LCA or multi-criteria assessment methods",
            "Advanced tools integrated into systems (e.g., automated LCA, decision-support tools)"
          ],
          matrix: [
            "No assessment method applied.",
            "Qualitative judgment (e.g., preferences, labels).",
            "Simplified quantitative methods (e.g., scoring, basic calculations).",
            "Structured LCA or multi-criteria methods used.",
            "Advanced, automated assessment integrated into procurement systems."
          ]
        }
      ]
    },
    {
      id: "E", key: "decision",
      name: "Supply chain & decision use",
      matrixName: "DSS & integration",
      description: "How environmental information is integrated across the supply chain and embedded into procurement decision-making: supplier engagement, the use of environmental data in decision processes, and the adoption of circular procurement practices. It reflects the extent to which procurement moves beyond internal considerations to incorporate upstream and downstream impacts, enabling holistic, lifecycle-based, and circular public purchasing.",
      questions: [
        {
          id: "Q14", capability: "Supply chain depth",
          title: "Supplier engagement",
          definition: "Supply chain refers to all actors involved in producing and delivering goods or services.",
          question: "To what extent are suppliers involved in providing environmental information?",
          options: [
            "No involvement",
            "Limited to a few suppliers",
            "Regular engagement with direct suppliers",
            "Engagement across multiple levels of suppliers",
            "Fully integrated and transparent supply chain"
          ],
          matrix: [
            "No supplier engagement beyond purchasing.",
            "Limited engagement with selected suppliers.",
            "Regular engagement with direct suppliers.",
            "Engagement extends to multiple supply chain tiers.",
            "Full supply chain integration with high transparency."
          ]
        },
        {
          id: "Q15", capability: "Decision integration",
          title: "Use of environmental information in decisions",
          definition: "",
          question: "How is environmental information used in procurement decisions?",
          options: [
            "Not used",
            "Informally considered",
            "Included as formal criteria",
            "Quantitatively evaluated and compared",
            "Fully integrated into decision-making tools and processes"
          ],
          matrix: [
            "Environmental information is not used in decisions.",
            "Informally considered.",
            "Included as formal criteria.",
            "Quantitatively evaluated and compared.",
            "Fully integrated into decision-support systems."
          ]
        },
        {
          id: "Q16", capability: "Circular practices",
          title: "Circular procurement practices",
          definition: "Circular practices aim to reduce waste and keep materials in use (e.g., reuse, repair, recycling, sharing).",
          question: "To what extent are circular strategies included in procurement?",
          options: [
            "Not considered",
            "Occasionally considered",
            "Applied in some cases",
            "Systematically integrated",
            "Fully embedded in procurement and organizational strategy"
          ],
          matrix: [
            "No circular practices considered.",
            "Occasional consideration (e.g., reuse when convenient).",
            "Circular practices applied in some cases.",
            "Systematically integrated into procurement.",
            "Fully embedded circular strategies across procurement and operations."
          ]
        }
      ]
    }
  ],

  // Profile options used for filtering on the dashboard.
  orgTypes: [
    "Municipality",
    "Regional / national authority",
    "School / education",
    "Hospital / health care",
    "Public utility / municipal service",
    "Other public body"
  ],
  roles: [
    "Procurement",
    "Sustainability / environment",
    "IT / data",
    "Finance",
    "Management",
    "Other"
  ],

  /*
   * Organisation / municipality metadata collected on the profile step.
   * `filter: true` makes the field available as a filter and "compare by" option on the dashboard.
   * Types: text | number | select. Order here = order on the form and in exported CSV.
   */
  profileFields: [
    { key: "name", label: "Municipality / organisation name", type: "text", hint: "Leave empty to stay anonymous", autocomplete: "organization" },
    { key: "type", short: "Organisation type", label: "Type of organisation", type: "select", optionsFrom: "orgTypes", filter: true },
    { key: "country", short: "Country", label: "Country", type: "select", filter: true, options: [
      "Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece",
      "Hungary", "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta", "Netherlands", "Poland", "Portugal", "Romania",
      "Slovakia", "Slovenia", "Spain", "Sweden", "Iceland", "Norway", "Switzerland", "United Kingdom", "Other"] },
    { key: "region", short: "Region", label: "Region / province", type: "text", hint: "e.g. NUTS 2 or NUTS 3 region", filter: true },
    { key: "population", label: "Population (inhabitants)", type: "number", hint: "Of the municipality, or of the area your organisation serves" },
    { key: "procurement_spend", short: "Procurement spend", label: "Annual procurement spend", type: "select", filter: true, options: [
      "Under €1 million", "€1–10 million", "€10–50 million", "€50–250 million", "Over €250 million", "Don't know"] },
    { key: "procurement_staff", short: "Procurement staff", label: "Staff working on procurement (FTE)", type: "select", filter: true, options: [
      "Less than 1", "1–5", "6–20", "More than 20", "Don't know"] },
    { key: "procurement_model", short: "Procurement model", label: "How is procurement organised?", type: "select", filter: true, options: [
      "Centralised (one procurement unit)", "Decentralised (each department buys)", "Mixed",
      "Mainly through a central purchasing body / joint procurement", "Don't know"] },
    { key: "eprocurement", short: "E-procurement", label: "Electronic procurement system", type: "select", filter: true, options: [
      "Own e-procurement / ERP system", "National or regional e-procurement platform", "Both", "None (spreadsheets, paper)", "Don't know"] },
    { key: "gpp_strategy", short: "GPP / CE strategy", label: "Green public procurement or circular economy strategy", type: "select", filter: true, options: [
      "Adopted", "In preparation", "No", "Don't know"] },
    { key: "role", label: "Your role", type: "select", optionsFrom: "roles", hint: "Optional" }
  ],

  // Population bands derived from the population number (used for dashboard filtering).
  populationBands: [
    { max: 10000, label: "Under 10,000" },
    { max: 50000, label: "10,000–50,000" },
    { max: 100000, label: "50,000–100,000" },
    { max: 250000, label: "100,000–250,000" },
    { max: 1000000, label: "250,000–1 million" },
    { max: Infinity, label: "Over 1 million" }
  ]
};

window.MODEL.populationBand = function (n) {
  n = Number(String(n == null ? "" : n).replace(/[^\d.]/g, ""));
  if (!n) return "";
  return window.MODEL.populationBands.find(b => n < b.max).label;
};

// Convenience: flat list of the 16 capability questions in order.
window.MODEL.questions = window.MODEL.dimensions.flatMap(d =>
  d.questions.map(q => Object.assign({ dimension: d.id }, q))
);
