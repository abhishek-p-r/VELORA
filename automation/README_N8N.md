# Califnco AquaPure — n8n AI Instagram Automation Guide

## Workflow File
Import `n8n-califnco-instagram-workflow.json` into n8n (Cloud Free Trial or Self-Hosted Docker).

## Google Sheets Schema (`Products` Tab)
Create a Google Sheet with these exact header columns:
`product_id | name | category | customer_price | description | published_status | ig_post_id | cloudinary_url | published_at | error_message`

Populate rows from `../seed/products.json` and leave `published_status` blank for products queued to post.

## Required Environment Variables in n8n
- `GOOGLE_SHEETS_SPREADSHEET_ID`: Your spreadsheet ID
- `HUGGINGFACE_API_TOKEN`: Free Hugging Face Inference API token (`hf_...`)
- `GROQ_API_KEY`: Free Groq API key (`gsk_...`) — or swap the URL to Gemini API (`generativelanguage.googleapis.com`)
- `CLOUDINARY_CLOUD_NAME` & `CLOUDINARY_UPLOAD_PRESET`: Unsigned Cloudinary upload preset
- `META_IG_USER_ID`: Instagram Business/Creator Account ID linked to a Facebook Page
- `META_IG_ACCESS_TOKEN`: Long-lived Meta Graph API token with `instagram_basic`, `instagram_content_publish`, and `pages_read_engagement`

## Duplicate & Verification Safety
- **Pick Next Unpublished Product** filters strictly for `published_status !== 'PUBLISHED'` and stops cleanly if all products are published.
- **Verify IG Publish Response** checks that Meta Graph API returned a non-empty published media `id` before marking the row `PUBLISHED`; otherwise it writes the error payload to `error_message` and sets `published_status = FAILED`.
