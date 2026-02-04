"use client";

import IntakeForm from '@/components/IntakeForm'
import { serverSideAction } from '@/utils/server-action';
import { getCookie } from 'cookies-next';
import React, { useState } from 'react'
import toast, { Toaster } from 'react-hot-toast';

function IntakeFormContainer() {
  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const rocSid = getCookie("res-ai-session")
  const [formLoader, setFormLoader] = useState(false)
  const convertToBase64 = (file: File): Promise<string | ArrayBuffer | null> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };
  const sendEmail = async (values: any) => {
    setFormLoader(true)
    const response = await serverSideAction(`mutation SendEmailWithTemplate($user: JSON, $appId: String, $templateName: String, $templateBody: JSON, $cc: JSON, $attachments: [AttachmentInput]) {
  sendEmailWithTemplate(user: $user, appId: $appId, templateName: $templateName, templateBody: $templateBody, cc: $cc, attachments: $attachments)
}`, values)
    console.log(response, "response")
    setFormLoader(false)

    if (response?.error) {
      alert("Something went wrong")
    } else {
      toast.success("Your request has been submitted successfully.")
    }
    try {
      const response = await fetch(process.env.NEXT_PUBLIC_ROC_BACKEND_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          session: typeof rocSid === "string" ? rocSid : "",
          "x-api-key": "121",
        },
        body: JSON.stringify({
          query: `mutation SendEmailWithTemplate($user: JSON, $appId: String, $templateName: String, $templateBody: JSON, $cc: JSON, $attachments: [AttachmentInput]) {
  sendEmailWithTemplate(user: $user, appId: $appId, templateName: $templateName, templateBody: $templateBody, cc: $cc, attachments: $attachments)
}`,
          variables: values,
        }),
      });

      const result = await response.json();
      console.log('GraphQL response:', result);

      if (result.errors?.length) {
        console.error('Submission failed:', result.errors || result.data);
        alert('Something went wrong');

      } else {
        alert('Request submitted successfully!');
      }
    } catch (err) {
      console.error('Network or GraphQL error:', err);
    }
  }
  const onSubmit = async (values: any) => {
    console.log('Form values before Base64:', values);

    if (Array.isArray(values.sampleFile) && values.sampleFile.length > 0) {
      try {
        const base64Files = await Promise.all(
          values.sampleFile.map((file: File) => convertToBase64(file))
        );

        const updatedValues = {
          ...values,
          sampleFilesBase64: base64Files,
        };


        console.log('Updated values with base64 files:', updatedValues);

        // You can now send `updatedValues` to your API
      } catch (err) {
        console.error('Error converting files to base64:', err);
      }
    } else {



      console.log('No files provided');
    }
  };

  return (
    <div><IntakeForm onSubmit={onSubmit} loading={formLoader} />
      <Toaster
        toastOptions={{
          style: {
            background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
            color: "white",
          },
        }}
      />
    </div>
  )
}

export default IntakeFormContainer