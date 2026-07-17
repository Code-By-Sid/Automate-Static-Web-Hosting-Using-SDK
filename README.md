
# 🚀 Static Website Hosting Automation using AWS SDK (Boto3)

http://static-website-hosting-buc-ket.s3-website.ap-south-1.amazonaws.com/

## 📌 Project Overview

This project automates the deployment of static HTML websites on Amazon S3 using AWS Lambda, API Gateway, and Python (Boto3). Users can upload an `index.html` file through a web interface, and the application automatically hosts the website in a unique folder within an S3 bucket. It also maintains a history of all uploaded websites in a `websites.json` file.

This project demonstrates a complete serverless architecture without using EC2, making it scalable, cost-effective, and easy to maintain.

---

# 🏗️ Architecture

```
                    +----------------------+
                    |      User Browser    |
                    +----------+-----------+
                               |
                               | Upload index.html
                               |
                               v
                    +----------------------+
                    |     API Gateway      |
                    +----------+-----------+
                               |
                               |
                               v
                    +----------------------+
                    |    AWS Lambda        |
                    |  (Python + Boto3)    |
                    +----------+-----------+
                               |
          ---------------------------------------------
          |                                           |
          |                                           |
          v                                           v
+-------------------------+               +---------------------------+
| Upload index.html       |               | Update websites.json      |
| to unique folder        |               | Store website metadata    |
+------------+------------+               +------------+--------------+
             \_________________________________________/
                               |
                               |
                               v
                    +----------------------+
                    |      Amazon S3       |
                    | Static Website Host  |
                    +----------+-----------+
                               |
                               |
                               v
                      Hosted Website URL
```

---

# ☁️ AWS Services Used

- Amazon S3
- AWS Lambda
- API Gateway
- IAM
- AWS SDK (Boto3)
- CloudWatch Logs

---

# ✨ Features

- Upload `index.html` directly from the browser.
- Automatic creation of a unique website folder.
- Static website hosting on Amazon S3.
- Automatic generation of hosted website URL.
- Stores upload history in `websites.json`.
- Displays the latest hosted website.
- Displays all previously uploaded websites.
- REST API using API Gateway.
- Fully serverless architecture.
- CORS support for browser-based uploads.
- No EC2 instance required.

---

# 📁 Project Structure

```
StaticWebsiteHosting/

│
├── lambda_function.py
├── requirements.txt
├── README.md
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
└── S3 Bucket
     │
     ├── website-20260717-101500/
     │      index.html
     │
     ├── website-20260717-104210/
     │      index.html
     │
     └── websites.json
```

---

# 🔄 Workflow

### Step 1

User selects an `index.html` file.

↓

### Step 2

Frontend converts the file into Base64.

↓

### Step 3

Frontend sends the file to API Gateway.

↓

### Step 4

API Gateway invokes Lambda.

↓

### Step 5

Lambda

- Decodes Base64.
- Creates a unique folder.
- Uploads `index.html` to S3.

↓

### Step 6

Lambda updates `websites.json`.

↓

### Step 7

Lambda returns the hosted website URL.

↓

### Step 8

Frontend displays

- Current website
- Previous websites

---

# 📦 S3 Bucket Structure

```
static-website-hosting-bucket/

│
├── website-20260717-101500/
│      index.html
│
├── website-20260717-104210/
│      index.html
│
├── website-20260717-110030/
│      index.html
│
└── websites.json
```

---

# 🌐 API Endpoints

## Upload Website

**POST**

```
/upload
```

### Request

```json
{
    "filename": "index.html",
    "file": "<Base64 Encoded HTML>"
}
```

### Response

```json
{
    "message": "Website uploaded successfully.",
    "websiteName": "website-20260717-101500",
    "hostedUrl": "http://bucket.s3-website.ap-south-1.amazonaws.com/website-20260717-101500/",
    "uploadedAt": "17 Jul 2026 10:15 AM"
}
```

---

## Get Hosted Websites

**GET**

```
/websites
```

### Response

```json
{
    "websites": [
        {
            "websiteName": "website-20260717-101500",
            "hostedUrl": "...",
            "uploadedAt": "..."
        }
    ]
}
```

---

# 📄 websites.json

```json
[
    {
        "websiteName": "website-20260717-101500",
        "hostedUrl": "http://bucket.s3-website.ap-south-1.amazonaws.com/website-20260717-101500/",
        "uploadedAt": "17 Jul 2026 10:15 AM"
    }
]
```

---

# 🛠️ Technologies Used

- Python 3.x
- Boto3
- HTML5
- CSS3
- JavaScript
- AWS Lambda
- API Gateway
- Amazon S3
- IAM

---

# 🔐 IAM Permissions Required

The Lambda execution role requires:

- `s3:GetObject`
- `s3:PutObject`
- `s3:DeleteObject`
- `s3:ListBucket`
- `logs:CreateLogGroup`
- `logs:CreateLogStream`
- `logs:PutLogEvents`

---

# 🌍 CORS Configuration

Allowed Methods

```
GET
POST
OPTIONS
```

Allowed Headers

```
*
```

Allowed Origins

```
*
```

or

```
http://your-s3-website-endpoint
```

---

# ▶️ How to Run

1. Create an S3 bucket.
2. Enable Static Website Hosting.
3. Upload the frontend files (`index.html`, `style.css`, `script.js`) to the bucket.
4. Create the Lambda function and deploy the provided code.
5. Configure API Gateway with:
   - `POST /upload`
   - `GET /websites`
6. Enable CORS.
7. Attach the Lambda function to both routes.
8. Update the API URL in `script.js`.
9. Open the S3 website endpoint.
10. Upload an `index.html` file and access the generated website URL.

---

---

# ▶️ ScreenShots

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/3d05484d-2188-4835-9aa7-a32e0cd11a11" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d6d6fb0a-016e-448b-984d-662cb7adcc1e" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/1b081e69-a4b5-4892-880c-22ccbb1e69ac" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/606007b5-68f8-4ae1-99e1-ee453061247e" />


---


# 📈 Future Enhancements

- Support uploading complete website folders (HTML, CSS, JS, Images).
- ZIP file upload with automatic extraction.
- Website preview before deployment.
- Custom domain integration using Route 53.
- HTTPS support using CloudFront and ACM.
- Website deletion functionality.
- Version history and rollback.
- Authentication using Amazon Cognito.
- Search and filter hosted websites.
- Deployment progress notifications.

---

# 📚 Learning Outcomes

This project demonstrates practical experience with:

- Serverless Application Development
- AWS Lambda
- Amazon S3 Static Website Hosting
- API Gateway REST APIs
- AWS IAM Roles and Policies
- Boto3 SDK
- RESTful API Development
- JSON Data Management
- CORS Configuration
- Frontend and Backend Integration

---

# 👨‍💻 Author

**Siddhesh Pradip More**

**Role:** Python & Generative AI Developer

**Technologies:** Python, AWS, GenAI, Flask, Boto3, API Development, Machine Learning, Cloud Computing

---

# 📄 License

This project is intended for educational and learning purposes.
