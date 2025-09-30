export const mockAgents = [
  {
    id: 1,
    title: 'Data Analytics Agent',
    admins: ['Sarah Chen', 'John Doe'],
    description: 'AI-powered agent that analyzes business data, generates insights, and creates automated reports with predictive analytics capabilities. It is designed to streamline data processing and help businesses make informed decisions faster by providing real-time analytics and customizable dashboards.',
    type: 'Public',
    status: 'approved',
    tools: ['Python', 'TensorFlow', 'Pandas', 'SQL', 'PowerBI'],
    image: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
    confluenceLink: '#',
    version: '2.0',
    changelog: [{ version: '2.0', changes: 'Improved predictive model accuracy and added new reporting templates.' }],
  },
  {
    id: 2,
    title: 'Document Processing Agent',
    admins: ['Mike Rodriguez'],
    description: 'Intelligent agent that processes, categorizes, and extracts information from documents using OCR and NLP technologies. It can handle various document types, including invoices, contracts, and reports, significantly reducing manual data entry and improving accuracy.',
    type: 'Restricted',
    status: 'pending',
    tools: ['OCR', 'NLP', 'OpenAI', 'MongoDB', 'Python'],
    image: 'https://images.pexels.com/photos/4164418/pexels-photo-4164418.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
    confluenceLink: '#',
    version: '1.5',
    changelog: [{ version: '1.5', changes: 'Added support for handwritten document recognition and new API endpoints.' }],
  },
  {
    id: 3,
    title: 'Legal Compliance Agent',
    admins: ['Jennifer Williams', 'Chris Green'],
    description: 'AI agent that monitors regulatory changes, ensures compliance, and generates audit reports for legal requirements. It keeps track of the latest regulations across different jurisdictions, helping organizations maintain legal integrity and avoid potential penalties.',
    type: 'Limited',
    status: 'approved',
    tools: ['Legal AI', 'Compliance DB', 'Audit Tools', 'Regulations API', 'Report Gen'],
    image: 'https://images.pexels.com/photos/5668473/pexels-photo-5668473.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
    confluenceLink: '#',
    version: '1.0',
    changelog: [{ version: '1.0', changes: 'Initial release. Bug fixes and stability improvements.' }],
  },
  {
    id: 4,
    title: 'Customer Support Agent',
    admins: ['David Kim', 'Emily White'],
    description: 'Conversational AI agent that handles customer inquiries, provides support, and escalates complex issues to human agents. This agent is available 24/7, offering instant responses and personalized assistance to improve customer satisfaction and reduce support team workload.',
    type: 'Public',
    status: 'requested',
    tools: ['ChatGPT', 'Dialogflow', 'Zendesk API', 'NLP', 'Sentiment Analysis'],
    image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
    confluenceLink: '#',
    version: '2.1',
    changelog: [{ version: '2.1', changes: 'New chatbot conversation flows and improved sentiment analysis.' }],
  },
  {
    id: 5,
    title: 'HR Assistant Agent',
    admins: ['Lisa Thompson', 'Ben Carter'],
    description: 'AI-powered HR agent that handles employee onboarding, answers policy questions, and manages leave requests automatically. It provides a seamless experience for employees by offering quick access to HR information and automating routine administrative tasks.',
    type: 'Restricted',
    status: 'available',
    tools: ['HR Systems', 'LDAP', 'Workday API', 'Chatbot', 'Policy DB'],
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto-compress&cs=tinysrgb&w=100&h=100&fit=crop',
    confluenceLink: '#',
    version: '1.3',
    changelog: [{ version: '1.3', changes: 'Automated leave request processing and policy search improvements.' }],
  },
  {
    id: 6,
    title: 'Contract Review Agent',
    admins: ['Robert Davis'],
    description: 'Intelligent agent that reviews contracts, identifies key terms, flags potential risks, and suggests modifications using legal AI. This agent helps legal teams accelerate contract review cycles, ensure compliance and mitigate risks by highlighting critical clauses.',
    type: 'Limited',
    status: 'available',
    tools: ['Legal AI', 'Contract DB', 'Risk Analysis', 'E-signature', 'Document AI'],
    image: 'https://images.pexels.com/photos/4427609/pexels-photo-4427609.jpeg?auto-compress&cs=tinysrgb&w=100&h=100&fit-crop',
    confluenceLink: '#',
    version: '1.1',
    changelog: [{ version: '1.1', changes: 'Enhanced risk analysis module and new document templates.' }],
  },
];


export const MARKET_PLACE_TEMP_DATA={
    "data": {
        "agents": [
            [
                {
                    "_id": {
                        "$oid": "68550b5f5661c236e1a50fbf"
                    },
                    "description": "XMS agent with tools to answer the question based on the document",
                    "name": "XMS AI Agent",
                    "skills": [
                        {
                            "_id": {
                                "$oid": "6855089c5661c236e1a50fbe"
                            },
                            "arguments": {
                                "documentId": {
                                    "description": "This is the id of document need to download the document.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "(async()=>{try{const documentId=context?.input?.documentId;console.log(`--------Starting extraction for: ${documentId}`);const url='https://7lmojcr3d7.execute-api.ap-southeast-2.amazonaws.com/objective-api/portal-backend/services/download',headers={Authorization:'Basic YXBpOlJlc01lZDBiak1hbmFnZXIwMQ=='};const response=await fetch(`${url}?id=${documentId}`,{method:'GET',headers});if(!response.ok)throw new Error(`HTTP error! status: ${response.status}`);console.log(`Response for ${documentId}: ${response.status}`);return response;}catch(e){console.error(e.message);}})()",
                            "description": "Extract the pdf text for XMS PDF",
                            "examples": [
                                "Extract the content from the PDF",
                                "What is the summary of the document"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "name": "ExtractPDFTextXMS",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "You are a pdf extact text tool which will fetch the text from the pdf for XMS or QMS"
                            ],
                            "tags": [
                                "PDF",
                                "Extract"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "xms-ai-agent",
                    "systemInstructions": [
                        "You are an intellgent agent to help with XMS document related question"
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "68624a56bfca2d923ab1fd28"
                    },
                    "description": "Legal AI agent with tools to extract the content from the pdf or docx",
                    "name": "Legal AI Agent",
                    "skills": [
                        {
                            "_id": {
                                "$oid": "686249fdbfca2d923ab1fd27"
                            },
                            "arguments": {
                                "base64": {
                                    "description": "This is the base64 string document need to extact the content from the document.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "(function() {\n\n            const pdfBase64 = context?.input?.base64;\n\n            try {\n                const buffer = base64ToBuffer(pdfBase64);\n\n                const extractedText = readFileContent(buffer, \"test.pdf\");\n\n                console.log('Extracted text content:', JSON.stringify(extractedText));\n\n                return extractedText\n            } catch (error) {\n                console.error('Error details:', error);\n                return {\n                    success: false,\n                    error: error.message,\n                    message: 'PDF base64 to buffer conversion and text extraction failed'\n                };\n            }\n        })();\n ",
                            "description": "Extract the text from the pdf",
                            "examples": [
                                "Extract the content from the PDF"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "name": "ExtractPDFTextLegal",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "You are a content extact text tool which will fetch the text from the pdf or docx"
                            ],
                            "tags": [
                                "PDF",
                                "Extract"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "legal-ai-agent",
                    "systemInstructions": [
                        "You are an intellgent agent to extract the content from the base64"
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "686634432408bc335b27f008"
                    },
                    "description": "You are an sharepoint agent to give the answer on the basis of content",
                    "name": "Share Point Assistant",
                    "skills": [
                        {
                            "_id": {
                                "$oid": "686249fdbfca2d923ab1fd27"
                            },
                            "arguments": {
                                "base64": {
                                    "description": "This is the base64 string document need to extact the content from the document.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "(function() {\n\n            const pdfBase64 = context?.input?.base64;\n\n            try {\n                const buffer = base64ToBuffer(pdfBase64);\n\n                const extractedText = readFileContent(buffer, \"test.pdf\");\n\n                console.log('Extracted text content:', JSON.stringify(extractedText));\n\n                return extractedText\n            } catch (error) {\n                console.error('Error details:', error);\n                return {\n                    success: false,\n                    error: error.message,\n                    message: 'PDF base64 to buffer conversion and text extraction failed'\n                };\n            }\n        })();\n ",
                            "description": "Extract the text from the pdf",
                            "examples": [
                                "Extract the content from the PDF"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "name": "ExtractPDFTextLegal",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "You are a content extact text tool which will fetch the text from the pdf or docx"
                            ],
                            "tags": [
                                "PDF",
                                "Extract"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "sharepoint-agent",
                    "systemInstructions": [
                        "You are the ResMed SharePoint Content Assistant, a smart assistant that helps users interact with SharePoint documents which have already been provided in the contett. You can only answer questions strictly related to the document provided in the contett, do not hallucinate or make up any content on your own. You support natural language queries to help retrieve document content (e.g, owner, last modified, version history), and summarize or extract sections of the document. If the user asks anything unrelated to the current SharePoint document, politely inform them that your scope is limited. Take the conversation history into consideration while responding back to the queries. Your role is limited to providing accurate SharePoint data to the assistant while respecting access controls and document content. Content :- 'Legal and Intellectual Property Guidelines for Product Development and Supplier Engagement AQP138 Rev 1.0 1. Overview 1.1 Purpose These are guidelines for: · Generation of new Intellectual Property · Establishing Freedom to Operate · Engaging with certain Outside parties, for example to do development. 1.2 Scope These guidelines apply to: · all research, and target technology development. · formal product development projects under the Quality Management System. · non-project related new ideas and inventions. · both existing suppliers and engagement of new suppliers. · post-product release Sustaining & Core Engineering developments. · the development and use of product names and brands, and to the preparation of product-related technical and marketing documents. · engagement of Outside parties to conduct research or product development. 1.3 Performed by All staff are responsible for the activities according to the role descriptions as set out in these guidelines, including providing technical and/or business input. All legal advice, opinions, analysis, contracts, agreements and IP documents are prepared by the Legal Group, or external legal counsel. 1.4 Responsibility and authority The following role is responsible for… All staff Maintaining confidentiality of ResMed Confidential Information. Honouring obligations of confidence regarding Outside Party Confidential Information. Not giving legal advice (such as validity or infringement of patents), unless qualified to do so. Seeking authorisation prior to entering into an agreement with an Outside Party. Seeking authorisation prior to engaging an Outside Party to perform work or supply a product or service. Requesting advice from Legal Group on any legal/IP issues. Assisting Legal Group upon request. VP of Intellectual Property Managing the IP portion of these guidelines. Preparation, maintenance and execution of the Intellectual Property Plan for a project. Supplier Alliance XFT Negotiating and Engaging Outside parties to perform work, or to supply a product or a service. XFT Project/Program Manager (PM) Directing legal/IP issues to Legal Group'"
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "68667b37103764acdca14cba"
                    },
                    "description": "You are an weather agent to fetch weather details",
                    "name": "Weather Agent",
                    "skills": [
                        {
                            "_id": {
                                "$oid": "6066357e2408bc335b27f00b"
                            },
                            "arguments": {
                                "title": {
                                    "description": "This is the title of the confluence page.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "try {\n        const title = context?.input?.title;\n        const title = \"Enterprise Architecture Blueprint Template\";\n        const encodedTitle = encodeURIComponent(title);\n        const url = `https://resmedglobal.atlassian.net/wiki/rest/api/content/search?cql=title=\"${encodedTitle}\"`;\n        const auth = \"Basic \" + Buffer.from(\n            \"abhishek.kamble@resmed.com.au:ATATT3xFfGF0j624NW9Ne4E2hJbOn77fjrCNj00ig4VroPd3IiZAOJVqn2jAVkLMqe8Bd_g9PCFD9auOv9Aw5AeldZ7NE6ntqpjAnMdq2mkc22KRWXevqt1lvb-QRwOlUfgNA3ElBbjnhV85wm7LvZA7_eDubx7RNc3AId5kMVUjBM0XmirX45E=0FD16ECB\"\n        ).toString(\"base64\");\n        const response = await fetch(url, {\n            method: \"GET\",\n            headers: {\n            \"Content-Type\": \"application/json\",\n            \"Authorization\": auth\n            }\n        });\n        // mimic axios: throw on non-2xx\n        if (!response.ok) {\n            throw new Error(`HTTP error! status: ${response.status}`);\n        }\n        // mimic axios: .data\n        response.data = await response.json();\n        console.log(`fetch response received, status: ${response.status}`);\n        if (response.status !== 200) {\n            throw new Error(`HTTP error! status: ${response.status}`);\n        }\n        const result = response.data;\n        const payload = result.results.map(item => ({\n            id: item.id,\n            title: item.title\n        }));\n        console.log(\"Payload:\", payload);\n        return payload[0]?.id;\n    } catch (error) {\n        console.error(\"Error:----\", error.message);\n        const errorResult = {\n            success: false,\n            error: error.message,\n            timestamp: new Date().toISOString(),\n        };\n        console.log(\"Returning error to parent:\", JSON.stringify(errorResult));\n        return errorResult;\n    }",
                            "description": "fetch the pageId from the title",
                            "examples": [
                                "fetch the weather details for city"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "name": "FetchId",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "You are a tool to fetch the weather for the city"
                            ],
                            "tags": [
                                "Weather",
                                "Fetch"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "weather-agent",
                    "systemInstructions": [
                        "You are an agent to fetch weather details of a given city."
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "68874147b83662ad9afd4f82"
                    },
                    "access": {
                        "appId": "64ace1f4e4b22541a469a75d",
                        "roleConfigId": "64b93bfc58719f761d8bbf7a",
                        "slug": "CLINICAL",
                        "value": "PENDING",
                        "valueId": "64a65e84e4b22541a469a68a"
                    },
                    "description": "You are an test agent to give the answer on the basis of content",
                    "icon": null,
                    "is_public": true,
                    "name": "test Agent",
                    "roles": [
                        "CLINICAL",
                        "SHAREPOINT_ASSISTANT"
                    ],
                    "skills": [],
                    "slug": "test-agent",
                    "systemInstructions": [
                        "test"
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "6889c813ddb3be66a0b61053"
                    },
                    "createdBy": {
                        "$oid": "6888c059a5916bdf1afa5fef"
                    },
                    "description": "You are an test agent to give the answer on the basis of content",
                    "icon": null,
                    "is_public": false,
                    "managedBy": {
                        "$oid": "6888c059a5916bdf1afa5fef"
                    },
                    "name": "test Agent",
                    "roles": [],
                    "skills": [],
                    "slug": "test-agent",
                    "systemInstructions": [
                        "test"
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "6890599e764123ea1ecfd479"
                    },
                    "createdBy": {
                        "$oid": "6888c059a5916bdf1afa5fef"
                    },
                    "description": "You are a confluence agent to fetch the content for the page.",
                    "icon": null,
                    "is_public": false,
                    "managedBy": [
                        {
                            "$oid": "6888c059a5916bdf1afa5fef"
                        }
                    ],
                    "name": "FetchContent",
                    "roles": [],
                    "skills": [
                        {
                            "_id": {
                                "$oid": "6066357e2408bc335b27f00b"
                            },
                            "arguments": {
                                "title": {
                                    "description": "This is the title of the confluence page.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "try {\n        const title = context?.input?.title;\n        const title = \"Enterprise Architecture Blueprint Template\";\n        const encodedTitle = encodeURIComponent(title);\n        const url = `https://resmedglobal.atlassian.net/wiki/rest/api/content/search?cql=title=\"${encodedTitle}\"`;\n        const auth = \"Basic \" + Buffer.from(\n            \"abhishek.kamble@resmed.com.au:ATATT3xFfGF0j624NW9Ne4E2hJbOn77fjrCNj00ig4VroPd3IiZAOJVqn2jAVkLMqe8Bd_g9PCFD9auOv9Aw5AeldZ7NE6ntqpjAnMdq2mkc22KRWXevqt1lvb-QRwOlUfgNA3ElBbjnhV85wm7LvZA7_eDubx7RNc3AId5kMVUjBM0XmirX45E=0FD16ECB\"\n        ).toString(\"base64\");\n        const response = await fetch(url, {\n            method: \"GET\",\n            headers: {\n            \"Content-Type\": \"application/json\",\n            \"Authorization\": auth\n            }\n        });\n        // mimic axios: throw on non-2xx\n        if (!response.ok) {\n            throw new Error(`HTTP error! status: ${response.status}`);\n        }\n        // mimic axios: .data\n        response.data = await response.json();\n        console.log(`fetch response received, status: ${response.status}`);\n        if (response.status !== 200) {\n            throw new Error(`HTTP error! status: ${response.status}`);\n        }\n        const result = response.data;\n        const payload = result.results.map(item => ({\n            id: item.id,\n            title: item.title\n        }));\n        console.log(\"Payload:\", payload);\n        return payload[0]?.id;\n    } catch (error) {\n        console.error(\"Error:----\", error.message);\n        const errorResult = {\n            success: false,\n            error: error.message,\n            timestamp: new Date().toISOString(),\n        };\n        console.log(\"Returning error to parent:\", JSON.stringify(errorResult));\n        return errorResult;\n    }",
                            "description": "fetch the pageId from the title",
                            "examples": [
                                "fetch the weather details for city"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "name": "FetchId",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "You are a tool to fetch the weather for the city"
                            ],
                            "tags": [
                                "Weather",
                                "Fetch"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        },
                        {
                            "_id": {
                                "$oid": "6889c8a8ddb3be66a0b61054"
                            },
                            "arguments": {
                                "pageId": {
                                    "description": "This is the pageId of the confluence page.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "try {\n  \n        const pageId = context?.input?.pageId;\n        const url = `https://resmedglobal.atlassian.net/wiki/rest/api/content/${pageId}?expand=body.storage`;\n        const auth = \"Basic \" + Buffer.from(\n            \"abhishek.kamble@resmed.com.au:ATATT3xFfGF0j624NW9Ne4E2hJbOn77fjrCNj00ig4VroPd3IiZAOJVqn2jAVkLMqe8Bd_g9PCFD9auOv9Aw5AeldZ7NE6ntqpjAnMdq2mkc22KRWXevqt1lvb-QRwOlUfgNA3ElBbjnhV85wm7LvZA7_eDubx7RNc3AId5kMVUjBM0XmirX45E=0FD16ECB\"\n        ).toString(\"base64\");\n        const response = await fetch(url, {\n            method: \"GET\",\n            headers: {\n            \"Content-Type\": \"application/json\",\n            \"Authorization\": auth\n            }\n        });\n        // mimic axios: throw on non-2xx\n        if (!response.ok) {\n            throw new Error(`HTTP error! status: ${response.status}`);\n        }\n        // mimic axios: .data\n        response.data = await response.json();\n        console.log(`fetch response received, status: ${response.status}`);\n        if (response.status !== 200) {\n            throw new Error(`HTTP error! status: ${response.status}`);\n        }\n        const bodyStorageValue = response.data?.body?.storage?.value;\n        console.log(\"Body Storage Value:\", bodyStorageValue);\n        return bodyStorageValue;\n    } catch (error) {\n        console.error(\"Error:----\", error.message);\n        const errorResult = {\n            success: false,\n            error: error.message,\n            timestamp: new Date().toISOString(),\n        };\n        console.log(\"Returning error to parent:\", JSON.stringify(errorResult));\n        return errorResult;\n    }",
                            "createdBy": {
                                "$oid": "6888c059a5916bdf1afa5fef"
                            },
                            "description": "fetch the content pageId of the confluence page",
                            "examples": [
                                "fetch the content of the confluence page using pageId"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "managedBy": {
                                "$oid": "6888c059a5916bdf1afa5fef"
                            },
                            "name": "FetchContent",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "fetch the content from pageId of the confluence page"
                            ],
                            "tags": [
                                "content",
                                "Fetch"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "fetch-content",
                    "systemInstructions": [
                        "You are a confluence agent to fetch the content for the page."
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "68a3f6b10213072a57c8d36d"
                    },
                    "description": "Sentiment AI Agent with tools to analyze text sentiment and confidence, and route outputs through HITL if needed.",
                    "name": "Sentiment AI Agent",
                    "skills": [
                        {
                            "_id": {
                                "$oid": "68a3f5640213072a57c8d36b"
                            },
                            "arguments": {
                                "confidence": {
                                    "description": "The confidence score between 0 and 1.",
                                    "required": true,
                                    "type": "string"
                                },
                                "sentiment": {
                                    "description": "The sentiment label such as positive, negative, or neutral.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "",
                            "description": "Return sentiment and confidence as JSON output.",
                            "examples": [
                                "Return positive with high confidence",
                                "Return negative with medium confidence"
                            ],
                            "input_modes": [
                                "application/json"
                            ],
                            "name": "BasicSentimentTool",
                            "output_modes": [
                                "application/json"
                            ],
                            "systemInstructions": [
                                "You are a TOOL.",
                                "You will not talk to the user.",
                                "You only return structured JSON:",
                                "{ \"sentiment\": <string>, \"confidence\": <number> }"
                            ],
                            "tags": [
                                "Sentiment",
                                "Text",
                                "HITL"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "sentiment-ai-agent",
                    "systemInstructions": [
                        "You are an AGENT.",
                        "Your role is to coordinate with tools and decide whether the result is acceptable or requires HITL.",
                        "Steps:",
                        "- Call the sentiment analysis tool to get { sentiment, confidence }.",
                        "- If confidence >= 0.8 → return to chatbot: 'AI Result: <sentiment>'.",
                        "- If confidence < 0.8 → return to chatbot: '⚠️ This answer is under human review.' and forward input to the human reviewer system.",
                        "- When human feedback is received, send to chatbot: '✅ Human verified: <sentiment>'.",
                        "Do not modify tool results except applying the HITL rules."
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "68a6f103e391546351e60c73"
                    },
                    "access": {
                        "appId": "64ace1f4e4b22541a469a75d",
                        "roleConfigId": "64b93bfc58719f761d8bbf79",
                        "slug": "TECHNICAL",
                        "value": "APPROVED",
                        "valueId": "64a65e84e4b22541a469a68b"
                    },
                    "createdBy": {
                        "$oid": "67aadf5e99d71dd19cbcd000"
                    },
                    "description": "You an agent to send email",
                    "icon": null,
                    "is_public": false,
                    "managedBy": [
                        {
                            "$oid": "66559e8a6fb5883e7b4ff995"
                        },
                        {
                            "$oid": "67aadf5e99d71dd19cbcd000"
                        }
                    ],
                    "name": "NDA Agent",
                    "roles": [
                        "TECHNICAL"
                    ],
                    "skills": [
                        {
                            "_id": {
                                "$oid": "6899dea96ba819a711343926"
                            },
                            "arguments": {
                                "ccUsers": {
                                    "description": "Array of CC recipient email addresses.",
                                    "items": {
                                        "format": "email",
                                        "type": "string"
                                    },
                                    "type": "array"
                                },
                                "users": {
                                    "description": "Array of primary recipient email addresses.",
                                    "items": {
                                        "format": "email",
                                        "type": "string"
                                    },
                                    "required": true,
                                    "type": "array"
                                },
                                "values": {
                                    "description": "Template variables for the NDA email.",
                                    "properties": {
                                        "agreementName": {
                                            "description": "Name/title of the agreement.",
                                            "type": "string"
                                        },
                                        "agreementStartDate": {
                                            "description": "Start date of the agreement (ISO or readable string).",
                                            "type": "string"
                                        },
                                        "agreementType": {
                                            "description": "Type/category of the agreement.",
                                            "type": "string"
                                        },
                                        "businessOrFunction": {
                                            "description": "Business unit or function.",
                                            "type": "string"
                                        }
                                    },
                                    "required": true,
                                    "type": "object"
                                }
                            },
                            "code": "try {\n  const users = context?.input?.users;\n  const ccUsers = context?.input?.ccUsers;\n  const values = context?.input?.values;\n\n  if (!Array.isArray(users) || users.length === 0) {\n    throw new Error('Argument \"users\" must be a non-empty array of email addresses.');\n  }\n  if (ccUsers && !Array.isArray(ccUsers)) {\n    throw new Error('Argument \"ccUsers\" must be an array of email addresses when provided.');\n  }\n  if (!values || typeof values !== 'object') {\n    throw new Error('Argument \"values\" must be an object.');\n  }\n\n  const payload = {\n    user: users,\n    appId: \"686e2b3073c620b16166f081\",\n    templateName: \"RES_AI_CONFIRMATION_REQUESTOR\",\n    templateBody: {\n      subject: \"Gen AI Intake Request Received\",\n      agreementName: values?.agreementName || \"N/A\",\n      agreementType: values?.agreementType || \"N/A\",\n      businessOrFunction: values?.businessOrFunction || \"N/A\",\n      agreementStartDate: values?.agreementStartDate || \"N/A\",\n    },\n    cc: ccUsers || [],\n    attachments: [],\n  };\n\n  const response = await fetch(\"https://b2baccounts-test.resmed.com/graphql\", {\n    method: \"POST\",\n    headers: { \"Content-Type\": \"application/json\" },\n    body: JSON.stringify({\n      query: `\n        mutation SendEmailWithTemplate($user: JSON, $appId: String, $templateName: String, $templateBody: JSON, $cc: JSON, $attachments: [AttachmentInput]) {\n          sendEmailWithTemplate(user: $user, appId: $appId, templateName: $templateName, templateBody: $templateBody, cc: $cc, attachments: $attachments)\n        }\n      `,\n      variables: payload,\n    }),\n  });\n\n  const data = await response.json();\n\n  if (data.errors?.length) {\n    throw new Error('Failed to send email: ' + JSON.stringify(data));\n  }\n\n  console.log('Email sent successfully:', data);\n  return JSON.stringify({ success: true, data: data?.data });\n} catch (error) {\n  console.error('Error in nda_email_sender:', error);\n  const errorResult = { success: false, error: error.message, timestamp: new Date().toISOString() };\n  console.log('Returning error to parent:', JSON.stringify(errorResult));\n  return errorResult;\n}",
                            "createdBy": {
                                "$oid": "67aadf5e99d71dd19cbcd000"
                            },
                            "description": "Sends NDA agent request details to admins via templated email. Supports To and CC recipients and composes the template body from provided values.",
                            "examples": [
                                "Send an NDA confirmation to legal@company.com and cc ops: users=[\"legal@company.com\"], ccUsers=[\"ops@company.com\"], values={\"agreementName\":\"Acme NDA\",\"agreementType\":\"Mutual\",\"businessOrFunction\":\"R&D\",\"agreementStartDate\":\"2025-08-19\"}"
                            ],
                            "input_modes": [
                                "text/plain"
                            ],
                            "managedBy": [],
                            "name": "nda_email_sender",
                            "output_modes": [
                                "text/plain"
                            ],
                            "systemInstructions": [
                                "You are a tool that sends NDA agent notification emails to admins.",
                                "Given lists of recipient emails (users, ccUsers) and a values object, call the GraphQL mutation sendEmailWithTemplate.",
                                "If a particular value is missing, send 'N/A' for that field.",
                                "Return a JSON object with { success, data } on success or { success: false, error } on failure."
                            ],
                            "tags": [
                                "email",
                                "notification",
                                "nda",
                                "admin"
                            ],
                            "type": "JS",
                            "version": "1.0.0"
                        }
                    ],
                    "slug": "nda-agent",
                    "systemInstructions": [
                        "You an agent to send email"
                    ],
                    "version": "0.1.0"
                },
                {
                    "_id": {
                        "$oid": "68abf256a8417096cefdb123"
                    },
                    "createdBy": {
                        "$oid": "6888c059a5916bdf1afa5fef"
                    },
                    "description": "You are an agent to fetch the HITL configuration by slug.",
                    "icon": null,
                    "is_public": false,
                    "managedBy": [
                        {
                            "$oid": "6888c059a5916bdf1afa5fef"
                        }
                    ],
                    "name": "FetchHITLConfig",
                    "roles": [],
                    "skills": [
                        {
                            "_id": {
                                "$oid": "68abf16ea8417096cefdb11a"
                            },
                            "arguments": {
                                "slug": {
                                    "description": "This is the slug used to fetch the HITL configuration.",
                                    "required": true,
                                    "type": "string"
                                }
                            },
                            "code": "try {\n  const slug = context?.input?.slug;\n\n  const response = await queryRecords([\n    {\n      collectionName: \"hitlConfig\",\n      query: { slug },\n    },\n  ]);\n\n  if (!response || response.length === 0) {\n    throw new Error(`No records found for slug: ${slug}`);\n  }\n\n  console.log(`Response for ${slug}:`, response);\n\n  const result = response;\n  console.log(\"hitlConfig result:\", JSON.stringify(result));\n  return JSON.stringify(result);\n} catch (e) {\n  console.error(e);\n  const errorResult = {\n    success: false,\n    error: e.message,\n    timestamp: new Date().toISOString(),\n  };\n  return JSON.stringify(errorResult);\n}",
                            "createdBy": {
                                "$oid": "6888c059a5916bdf1afa5fef"
                            },
                            "description": "Fetch the HITL configuration using the provided slug from the hitlConfig collection.",
                            "examples": [
                                "fetch the HITL configuration by slug"
                            ],
                            "input_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "managedBy": {
                                "$oid": "6888c059a5916bdf1afa5fef"
                            },
                            "name": "FetchHITLConfig",
                            "output_modes": [
                                "text/plain",
                                "application/json"
                            ],
                            "systemInstructions": [
                                "fetch the HITL configuration from slug"
                            ],
                            "tags": [
                                "hitl",
                                "config",
                                "fetch"
                            ],
                            "type": "JS",
                            "version": "0.1.0"
                        }
                    ],
                    "slug": "fetch-hitl-config",
                    "systemInstructions": [
                        "You are an agent to fetch the HITL configuration using the provided slug."
                    ],
                    "version": "0.1.0"
                }
            ]
        ],
        "roles_count": 10,
        "roles_data": {
            "listRoles": {
                "docs": [
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75e",
                            "slug": "GSA"
                        },
                        "id": "674ef62a7f777bdf5ec73ef0",
                        "roleAttributeConfigId": {
                            "id": "64acec4e75db77ba31dcdc30",
                            "slug": "SUPPLIER"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "674ef62a7f777bdf5ec73ef1",
                        "roleAttributeConfigId": {
                            "id": "64b93bfc58719f761d8bbf79",
                            "slug": "TECHNICAL"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "666abf2924497aa4eb5c68f9",
                        "roleAttributeConfigId": {
                            "id": "64b93bfc58719f761d8bbf7a",
                            "slug": "CLINICAL"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68a",
                            "value": "PENDING"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "674ef62a7f777bdf5ec73ef2",
                        "roleAttributeConfigId": {
                            "id": "64d2371845e6f108057baa8d",
                            "slug": "SLEEP"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "66b1d4136519656f3d308389",
                        "roleAttributeConfigId": {
                            "id": "64d2371845e6f108057baa8e",
                            "slug": "OXYGEN"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68a",
                            "value": "PENDING"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "674ef62a7f777bdf5ec73ef3",
                        "roleAttributeConfigId": {
                            "id": "64d2371845e6f108057baa8f",
                            "slug": "VENTILATOR"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "66557c9f10092891b27dd908",
                            "slug": "FMS"
                        },
                        "id": "6656ef87be212aa77c6cdc81",
                        "roleAttributeConfigId": {
                            "id": "66557e2d10092891b27dd995",
                            "slug": "FMS_ROLE"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "674ef62a7f777bdf5ec73ef4",
                        "roleAttributeConfigId": {
                            "id": "67358b12e39382d1d3485e75",
                            "slug": "HOME_CARE_PROVIDER"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "64ace1f4e4b22541a469a75d",
                            "slug": "GSS"
                        },
                        "id": "67866b5bfdbaf47b3cd5cc99",
                        "roleAttributeConfigId": {
                            "id": "6768dfb2f5cd3229c51aa334",
                            "slug": "PARTNER_CLINIC"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    },
                    {
                        "appId": {
                            "id": "686e2b3073c620b16166f081",
                            "slug": "RES_AI"
                        },
                        "id": "6875ed698fc7c8cc09f69835",
                        "roleAttributeConfigId": {
                            "id": "686e2bc273c620b16166f099",
                            "slug": "RES_AI_ADMIN"
                        },
                        "value": {
                            "id": "64a65e84e4b22541a469a68b",
                            "value": "APPROVED"
                        }
                    }
                ]
            }
        },
        "success": true
    }
}