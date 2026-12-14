<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/78162004-04a4-4a49-a5d0-fac6e48eb84b

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Integrated glossary and assessment module

The contents page contains a separate four-card section styled to match the
approved glossary and assessment interface:

1. Mathematical glossary (`MathTerms`)
2. Book assessment tools with four selectable N1–N4 presets (`BookAssessmentTools`)
3. Knowledge-check test (`TestGenerators`, thematic mode)
4. Summative test (`TestGenerators`, summative mode)

The assessment pages include student and teacher exports, answers, explanations,
and a three-part MAT rubric: Method, Accuracy, and Task completion.

Inside the book assessment page, a learner can choose either one-question-at-a-time
navigation or the complete-test view. The selected preset opens immediately and
keeps the existing online checking and Word/PDF export workflow.
