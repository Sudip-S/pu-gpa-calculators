# PU Gradebook

**[Open the GPA calculator](https://pu-gpa-calculators.vercel.app/)**

Calculate semester GPA, track your cumulative GPA and plan the grades you need to reach a goal. No sign-in or server database is required.

![PU Gradebook showing semester navigation, grade buttons and academic progress](docs/calculator.png)

## Choose a calculator

| Mode | Use it for |
| --- | --- |
| **Full CGPA** | Enter grades across the eight semesters of Purbanchal University BE Computer Engineering. See semester results, cumulative GPA, credits passed, remaining subjects, best completed semester and grade distribution. |
| **Quick GPA** | Add up to 50 custom subjects with their own credits. This worksheet uses the same grade scale and stays separate from Full CGPA. |
| **Target GPA** | Use your Full CGPA results or enter current GPA, graded credits and program credits manually. See the required future average, rounded up to two decimal places. |

The built-in curriculum covers **49 subjects and 145 credits** for the **2010–2020** batch. The 2020+ curriculum is unavailable. All results are unofficial estimates.

## Try it

1. Start with a blank first semester in Full CGPA.
2. Select **A+** for Computer Programming (4 credits) and **B** for Communicative English (3 credits).
3. Both SGPA and CGPA should show **3.57**. The calculator divides 25 weighted points by 7 graded credits.
4. Select B again to clear it. The average rises to **4.00**. Selecting F instead gives **2.29**.

Use Tab to move between subjects, arrow keys to move between grade buttons, Enter or Space to select, and Delete to clear. On phones, selecting a grade moves focus to the next subject.

## Import a semester

Choose **Import grades** and paste grades in the order displayed. For example, try `A+, A, B+, B, A, A+, B`. A dash skips a subject and preserves its old grade.

You can also read a PNG, JPEG, WebP, PDF page, CSV or text file up to 15 MB. The reader extracts letter grades in reading order. Crop images to the grade column for best results. Recognition can miss grades or misread unrelated letters. Verify each row in the editable preview before selecting **Apply grades**.

## Understand your results

The [GPA calculation](lib/gpa.ts) weights each grade by its credits. Blank grades are excluded. F adds graded credits but no points. The progress chart counts graded subjects other than F toward credits passed. Only complete semesters compete for the best semester.

Target GPA assumes existing grades stay fixed and all remaining program credits receive grades. It does not model grade replacements or retakes. Open **Grading scale** for point values or inspect the [curriculum data](lib/batches.ts).

## Privacy and backups

Grades save in this browser for this site. Other people using the same browser profile can see them. Marksheet recognition runs locally with PDF.js and Tesseract.js. The application does not upload the files.

- **Download PDF** creates a readable results report for the active worksheet.
- **Tools → Export backup** creates a JSON file for both worksheets. Keep it private.
- **Tools → Import backup** validates a saved file. Confirm before replacing both worksheets.
- **Reset semester** clears only the selected semester. **Tools → Reset all data** clears both worksheets. Clearing browser site data also removes grades.

## Run locally

Use Node.js 22.13 or newer and npm.

```sh
npm ci
npm run dev
```

Open [the local calculator](http://localhost:3000). To test offline use, stop the development server and run the production version on a separate port.

```sh
npm run build
npm run start -- --hostname 127.0.0.1 --port 3001
```

Open [the production preview](http://127.0.0.1:3001) online once. Wait for **Ready offline** under **Tools** before disconnecting. Install through the browser’s Install app or Add to Home Screen command where supported. Storage is separate for each host and port.

The production build prepares local language files and workers and generates a cache list for the service worker. Deploy using `npm run build` and serve over HTTPS. Development mode skips service worker registration.

## Verify changes

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
```

The tests start a local production server on port 3124. They cover weighted grades, reset and reload, mobile bulk entry, worksheet isolation, targets, offline PDF import and report download.

For curriculum corrections, include the program, batch, semester, subject and a link to the university syllabus. Keep personal transcripts out of public issues.
