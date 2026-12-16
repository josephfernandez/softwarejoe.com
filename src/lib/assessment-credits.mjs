// One offer per provider. The dollar figures keep each seller's published units.
export const checked='2026-12-15';
export const credits=[
  {provider:'WC AI Works',offer:'AI Workflow Opportunity Audit',fee:299,starting:false,days:30,
   rule:'Buy the $3,500 founding pilot setup within 30 days of roadmap delivery.',source:'https://ai.bigironconstruction.co/services/ai-workflow-audit'},
  {provider:'Setup Edge',offer:'AI Time Audit',fee:497,starting:false,days:30,
   rule:'Book the setup within 30 days.',source:'https://setupedge.com/faq'},
  {provider:'CodeMint',offer:'AI Workflow Audit',fee:1250,starting:false,days:30,
   rule:'Start implementation within 30 days of receiving the audit.',source:'https://codemintofficial.com/ai-workflow-audit/'},
  {provider:'Veldi',offer:'AI Ops Audit',fee:4500,starting:false,days:30,
   rule:'Start the build within 30 days.',source:'https://veldi.ai/ai-ops-audit'},
  {provider:'Pocket Square',offer:'AI Systems Blueprint',fee:1500,starting:false,days:60,
   rule:'Apply the fee to installation or a larger project within 60 days.',source:'https://pocketsquare.ai/small-business'},
  {provider:'TruVision AI',offer:'AI Opportunity Assessment',fee:1500,starting:true,days:90,
   rule:'Engage the team for implementation within 90 days. The credit goes on the first invoice.',source:'https://truvisionai.com/ai-assessment/'}
];
export const thirty=credits.filter(row=>row.days===30).length;
export const heading='When do AI audit credits expire?';
export const creditUrl='https://softwarejoe.com/ai-consulting-for-small-business/#assessment-credits';
export const csvPath='/ai-assessment-credits.csv';
export const pdfPath='/ai-assessment-credits.pdf';
