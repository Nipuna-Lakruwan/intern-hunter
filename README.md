# InternHunter

Recent internships and jobs in Sri Lanka, plus a CV checker that runs entirely in your browser. Free, no login.

**Live:** https://nipuna-lakruwan.github.io/intern-hunter/

## What it does

- **Job board.** Browse internships and jobs found in the last 30 days. Search by title or company, and filter by type and
  location. Each one links to the original listing on LinkedIn or [ITPro.lk](https://itpro.lk/).
- **CV checker.** Paste your CV and a job description to see which skills match, which are missing, and how to improve
  the wording.

## Good to know

- The board is a snapshot, not a live feed. The page shows when it was last updated, and some jobs may already be closed.
- Many overseas remote jobs only accept people living in certain countries, so check the listing first.
- The CV checker looks for about 65 known skills by keyword. The score is a guide, not what an employer or their
  software will see.

## Privacy

Your CV and the job description stay in your browser. They are not uploaded or saved.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://127.0.0.1:8000. It is plain HTML, CSS and JavaScript with no build step.

To check the CV matcher:

```bash
node tests/cv-engine.test.js
```

## Contributing

Missing a skill? Add it to the list at the top of `js/cv-engine.js` and open a pull request. Bug reports and requests to
remove a listing are welcome as issues.

## License

The code is MIT. Job titles and company names belong to their owners. Not affiliated with LinkedIn or ITPro.lk.
