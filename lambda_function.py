import json
import boto3
import base64
from datetime import datetime
from botocore.exceptions import ClientError

# =====================================
# Configuration
# =====================================

BUCKET_NAME = "static-website-hosting-buc-ket"
REGION = "ap-south-1"

s3 = boto3.client("s3")

# =====================================
# Common Response Headers (CORS)
# =====================================

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Content-Type": "application/json"
}

# =====================================
# Generate Website URL
# =====================================

def generate_website_url(folder_name):
    return (
        f"http://{BUCKET_NAME}.s3-website.{REGION}.amazonaws.com/"
        f"{folder_name}/"
    )


# =====================================
# Read websites.json
# =====================================

def read_websites():

    try:

        response = s3.get_object(
            Bucket=BUCKET_NAME,
            Key="websites.json"
        )

        content = response["Body"].read().decode("utf-8")

        if content.strip() == "":
            return []

        return json.loads(content)

    except ClientError as e:

        error = e.response["Error"]["Code"]

        # File doesn't exist yet
        if error == "NoSuchKey":
            return []

        raise

    except Exception:

        return []


# =====================================
# Save websites.json
# =====================================

def save_websites(data):

    s3.put_object(

        Bucket=BUCKET_NAME,

        Key="websites.json",

        Body=json.dumps(data, indent=4),

        ContentType="application/json"

    )


# =====================================
# Upload index.html
# =====================================

def upload_html(folder_name, filename, html_data):

    key = f"{folder_name}/{filename}"

    s3.put_object(

        Bucket=BUCKET_NAME,

        Key=key,

        Body=html_data,

        ContentType="text/html"

    )

    return key


# =====================================
# Create Website Metadata
# =====================================

def create_metadata(folder_name):

    upload_time = datetime.now().strftime("%d %b %Y %I:%M %p")

    return {

        "websiteName": folder_name,

        "hostedUrl": generate_website_url(folder_name),

        "uploadedAt": upload_time

    }
# =====================================
# POST /upload
# =====================================

def upload_website(event):

    try:

        # Read request body

        body = json.loads(event["body"])

        filename = body.get("filename")

        file_data = body.get("file")

        if not filename:

            return {
                "statusCode": 400,
                "headers": CORS_HEADERS,
                "body": json.dumps({
                    "error": "Filename is missing."
                })
            }

        if not file_data:

            return {
                "statusCode": 400,
                "headers": CORS_HEADERS,
                "body": json.dumps({
                    "error": "File data is missing."
                })
            }

        # Only allow index.html

        if filename.lower() != "index.html":

            return {
                "statusCode": 400,
                "headers": CORS_HEADERS,
                "body": json.dumps({
                    "error": "Only index.html can be uploaded."
                })
            }

        # Decode Base64 HTML

        html_data = base64.b64decode(file_data)

        # Create unique folder

        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")

        folder_name = f"website-{timestamp}"

        # Upload HTML file

        upload_html(
            folder_name,
            filename,
            html_data
        )

        # Read existing metadata

        websites = read_websites()

        # Create new metadata

        website_info = create_metadata(folder_name)

        # Add newest website at top

        websites.insert(0, website_info)

        # Save JSON

        save_websites(websites)

        # Success response

        return {

            "statusCode": 200,

            "headers": CORS_HEADERS,

            "body": json.dumps({

                "message": "Website uploaded successfully.",

                "websiteName": website_info["websiteName"],

                "hostedUrl": website_info["hostedUrl"],

                "uploadedAt": website_info["uploadedAt"]

            })

        }

    except Exception as e:

        print(e)

        return {

            "statusCode": 500,

            "headers": CORS_HEADERS,

            "body": json.dumps({

                "error": str(e)

            })

        }
# =====================================
# GET /websites
# =====================================

def get_websites():

    try:

        websites = read_websites()

        return {

            "statusCode": 200,

            "headers": CORS_HEADERS,

            "body": json.dumps({

                "websites": websites

            })

        }

    except Exception as e:

        return {

            "statusCode": 500,

            "headers": CORS_HEADERS,

            "body": json.dumps({

                "error": str(e)

            })

        }


# =====================================
# OPTIONS (CORS Preflight)
# =====================================

def options_response():

    return {

        "statusCode": 200,

        "headers": CORS_HEADERS,

        "body": ""

    }


# =====================================
# Lambda Handler
# =====================================

def lambda_handler(event, context):

    print(json.dumps(event))

    try:

        method = event.get("requestContext", {}) \
                      .get("http", {}) \
                      .get("method", "")

        path = event.get("rawPath", "")

        # -----------------------------
        # OPTIONS
        # -----------------------------

        if method == "OPTIONS":

            return options_response()

        # -----------------------------
        # POST /upload
        # -----------------------------

        elif method == "POST" and path.endswith("/upload"):

            return upload_website(event)

        # -----------------------------
        # GET /websites
        # -----------------------------

        elif method == "GET" and path.endswith("/websites"):

            return get_websites()

        # -----------------------------
        # Invalid Route
        # -----------------------------

        return {

            "statusCode": 404,

            "headers": CORS_HEADERS,

            "body": json.dumps({

                "error": "Route Not Found"

            })

        }

    except Exception as e:

        print(e)

        return {

            "statusCode": 500,

            "headers": CORS_HEADERS,

            "body": json.dumps({

                "error": str(e)

            })

        }