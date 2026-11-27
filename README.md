# LCA–Procurement Maturity Self-Assessment (ECLECTIC)

An interactive, static website that lets public bodies (municipalities, schools, hospitals, regional authorities and public services) assess **how mature they are at integrating procurement information with Life Cycle Assessment (LCA)** and see the **pathway to the next phase**.

It was developed within the [ECLECTIC project](https://www.eurac.edu/en/projects/eclectic).

## What the site does

| Page | Purpose |
|---|---|
| **Assessment** | An organisation profile (name, type, country, region, population, procurement spend, staff, procurement model, e-procurement, GPP/CE strategy, all optional) and 17 questions: an overall self-rating (Q0) plus 16 capabilities in 5 dimensions: Data readiness, Data management, System integration, Environmental assessment (LCA use), and Supply chain & decision use. Each has a "Don't know" option. Answers are saved in the browser. |
| **My results** | Overall phase (0–4) and maturity index, a radar and bar profile per dimension, a self-perception check (Q0 vs. measured), the **top 5 priority next steps** (now → next phase, from the matrix), and the user's position in the full maturity matrix. Can be exported as JSON or CSV, printed to PDF, shared as a link, or submitted (optional). |
| **The model** | The full maturity matrix (5 phases × 16 capabilities) and the scoring rules. |
| **Dashboard** | For governments and coordinating bodies: load many results (drag and drop JSON/CSV files, or a collection sheet) to see the phase distribution, dimension averages, a capability × phase heatmap, maturity by type of organisation, and self-perception gaps. Results can be filtered by type, region and country. It ships with **clearly labelled synthetic data** so the dashboard can be previewed before real data exists. |
| **About** | Authors, partners, funding, privacy, data format. |

No build step and no external libraries: it is plain HTML, CSS and JavaScript. It works from GitHub Pages or by opening `index.html` directly.

## Publish on GitHub Pages

```bash
git init
git add index.html assets google-apps-script README.md .nojekyll
git commit -m "LCA–procurement maturity self-assessment"
git branch -M main
git remote add origin https://github.com/<your-account>/<repo-name>.git
git push -u origin main
```

Then, on GitHub, go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The site will be at `https://<your-account>.github.io/<repo-name>/`.

## Customise

* **Authors, partners, funding:** edit `assets/js/config.js`. The `authors` list is empty for now; add `{ name, affiliation, orcid }` entries.
* **Questions, answer options, matrix text, phase summaries:** edit `assets/js/model.js`. All pages read from this file.
* **Scoring:** see `score()` in `assets/js/app.js`. Current rules:
  * capability score: 0–4 (“Don't know” excluded);
  * dimension score: mean of its capabilities;
  * maturity index: mean of the 5 dimension scores (equal weight per dimension);
  * phase: the whole level reached by the index (2.0–2.99 → Phase 2);
  * Q0 is a self-rating that is compared with the index, not counted in it.

## Collecting results from many organisations (optional)

Every organisation gets its score immediately. When a respondent opens **My results**, the result is sent automatically to a Google Sheet that only your team can read. Respondents are told this on the profile page, next to the "See my results" button, and on the results page. Opening the results again after changing answers updates the same row instead of adding a new one.

### Connect the Google Sheet (about 5 minutes)

1. Open the results Google Sheet, then go to **Extensions → Apps Script**.
2. Delete the sample code and paste the contents of [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Save.
3. Go to **Project Settings** (gear icon) → **Script properties** → **Add script property**:
   `READ_KEY` = a long secret, such as a random phrase. Only people with this key can load the results into the dashboard.
4. Go to **Deploy → New deployment**, choose the type **Web app**, and set:
   * *Execute as:* **Me**
   * *Who has access:* **Anyone** (respondents don't need a Google account)

   Click **Deploy**, approve the permissions, and copy the **Web app URL** (it ends in `/exec`).
5. Paste that URL into `submitUrl` in [`assets/js/config.js`](assets/js/config.js) and publish the site.

The script writes to a tab called **Responses**, which it creates itself. If an organisation shares again from the same browser, its row is updated instead of duplicated.

**To see the data:** open the dashboard at `…/#/dashboard?admin`. This address is not linked from the site, so other users never see the option. Click **Load shared results (Google Sheet)** and enter the `READ_KEY`.

**If you change the script later,** use **Deploy → Manage deployments → Edit → Version: New version**. This keeps the same URL.

### Before collecting real data

* Add a privacy notice (data controller, purpose, retention, contact for deletion) and put its link in `sharing.privacyUrl` in `config.js`. Adapt `sharing.consentText` to it.
* Anyone with the site can send a submission. Check the sheet from time to time for junk rows.
* Keep the Google Sheet itself private. Don't share it with "Anyone with the link".

### Without the sheet

Respondents can click **Download JSON/CSV** and email the file. The coordinator drops all the files onto the **Dashboard**.

## Data format

One row (CSV) or object (JSON) per organisation. Answers are `0`–`4`, `DK` means “Don't know”, and empty means not answered.

```json
{ "schema": "eclectic-maturity/1", "id": "…", "date": "2026-11-27T…",
  "profile": { "name": "", "type": "Municipality", "country": "Italy", "region": "", "population": "45000",
               "procurement_spend": "€10–50 million", "procurement_staff": "1–5", "procurement_model": "Mixed",
               "eprocurement": "Both", "gpp_strategy": "In preparation", "role": "Procurement" },
  "answers": { "Q0": 2, "Q1": 2, "Q2": 1, "…": "…", "Q16": "DK" } }
```

## Notes on the source instrument

* In the original questionnaire, the Q2 (environmental data availability) options were listed in the order 0, 1, **3, 2**, 4. The site shows them in order 0–4. The meaning of each level is unchanged.
* Each answer level of Q1–Q16 corresponds to one phase column of the maturity matrix. The pathway uses the matrix wording.
* The one-sentence phase summaries (home page, results) were written for the site based on the matrix columns. Please review them in `model.js`.

## Authors

Jonathan Edgardo Cohen ([ORCID](https://orcid.org/0000-0001-5252-6504)) · Rita Garcia, Itecons ([ORCID](https://orcid.org/0000-0002-1653-8249)) · Leonardo Rosado, Chalmers University of Technology ([ORCID](https://orcid.org/0000-0002-1674-6785)) · Jurgita Bruneckiene, Kaunas University of Technology ([ORCID](https://orcid.org/0000-0002-8281-1813)) · Lina Dagilienė, Kaunas University of Technology ([ORCID](https://orcid.org/0000-0001-6564-7663))

## How to cite

Cohen, J. E., Garcia, R., Rosado, L., Bruneckiene, J., & Dagilienė, L. (2026). *Data Capability Maturity Self-Assessment for LCA-informed Green Public Procurement* (v1.0). Zenodo. https://doi.org/10.5281/zenodo.22211532

The instrument is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Funding

European Commission through the Driving Urban Transitions Partnership, Formas, FCT, LMT and MUR [Grant No. F-DUT-2022-02234]; Fundação para a Ciência e a Tecnologia [Grant Numbers: UID/6438/2025 (https://doi.org/10.54499/UID/06438/202); DUT/0009/2022 (https://doi.org/10.54499/DUT/0009/2022)].
