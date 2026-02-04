"use client"
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState } from 'react';
import { getCookie } from 'cookies-next';

export default function IntakeForm({ onSubmit, loading = false }: { onSubmit: (values: any) => void, loading: boolean }) {
  const [fileName, setFileName] = useState('');
  const placeholders: Record<string, string> = {
    useCase: 'Describe the AI use case or problem statement you want to address.',
    description: 'Provide a brief summary of how the AI solution would work.',
    businessBenefit: 'Explain the expected impact, such as improved efficiency or cost reduction.',
    requestedBy: 'your.name@company.com',
    businessStakeholder: 'stakeholder.name@company.com',
    sourceData: 'List relevant data sources (e.g., internal tools, SharePoint, Excel, APIs).',
    businessVertical: 'Specify the business area or department (e.g., Finance, Leagal).',
    targetUsers: 'Identify who will use the solution (e.g., employees, managers, customers).',
    requestorName: 'Enter your full name',
    businessStakeholderName: 'Enter stakeholder’s full name',
    timelineOrDeadline: 'Mention any timeline, deadline, or desired delivery date (e.g., Q4 2025)'
  };

  const formik = useFormik({
    initialValues: {
      useCase: '',
      description: '',
      businessBenefit: '',
      requestedBy: getCookie("rocEmail") ?? "user@gmail.com"
      ,
      businessStakeholder: '',
      sourceData: '',
      businessVertical: '',
      targetUsers: '',
      requestorName: '',
      businessStakeholderName: '',
      timelineOrDeadline: '',
      sampleFile: null,
    },
    validationSchema: Yup.object({
      useCase: Yup.string().required('Use Case is required'),
      description: Yup.string().required('Description is required'),
      businessBenefit: Yup.string().required('Business Benefit is required'),
      requestedBy: Yup.string().email('Invalid email').required('Required'),
      businessStakeholder: Yup.string().email('Invalid email').required('Required'),
      sourceData: Yup.string().required('Source data is required'),
      businessVertical: Yup.string().required('Business Vertical is required'),
      targetUsers: Yup.string().required('Target Users is required'),
      requestorName: Yup.string().required('Requestor Name is required'),
      businessStakeholderName: Yup.string().required('business Stakeholder Name is required'),
      timelineOrDeadline: Yup.string().required('Timeline / Deadline Name is required'),


    }),
    onSubmit: (values) => {
      console.log(values);
      onSubmit(values)
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setFileName(files.map((file) => file.name).join(', ')); // show all filenames
      formik.setFieldValue('sampleFile', files); // store array of files
    }
  };


  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-8 text-center ">
        <h1 className="text-3xl font-bold text-primary-dark " style={{ fontFamily: "VastagoGroteskBold" }}>Intake Request Form</h1>
        <p className="text-primary-dark/70 " style={{ fontFamily: "PlusJakartaSans" }}>Please fill out the form to submit your request</p>
      </div>

      <div className="rounded-xl border border-[#bab9ff]/30 bg-white shadow-lg shadow-primary-medium/10 dark:border-primary-dark/50 dark:bg-gray-800">
        <form onSubmit={formik.handleSubmit} className="p-8 space-y-6">
          {['useCase', 'description', 'businessBenefit', "businessVertical", 'sourceData'].map((field) => (
            <div key={field}>
              <label className="block text-sm font-semibold text-primary-dark dark:text-gray-300 capitalize" style={{ fontFamily: "VastagoGroteskSemiBold" }}>
                {field == "description" ? "Business Problem (Description)" : field.replace(/([A-Z])/g, ' $1')} <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={field === 'useCase' ? 2 : 4}
                name={field}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values[field]}
                placeholder={placeholders[field]}
                className="mt-1 w-full rounded-lg border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:bg-gray-700 dark:text-white"
                style={{ fontFamily: "PlusJakartaSans" }}
              />
              {formik.touched[field] && formik.errors[field] && (
                <p className="text-sm text-red-600 mt-1">{formik.errors[field]}</p>
              )}
            </div>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['requestorName', 'requestedBy', 'businessStakeholderName', 'businessStakeholder'].map((field) => (
              <div key={field}>
                <label className="block text-sm font-semibold text-primary-dark dark:text-gray-300 capitalize" style={{ fontFamily: "VastagoGroteskSemiBold" }}>
                  {field.replace(/([A-Z])/g, ' $1')}  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name={field}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values[field]}
                  placeholder={placeholders[field]}
                  disabled={field == "requestedBy"}
                  className="mt-1 w-full rounded-lg border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:bg-gray-700 dark:text-white"
                  style={{ fontFamily: "PlusJakartaSans" }}
                />
                {formik.touched[field] && formik.errors[field] && (
                  <p className="text-sm text-red-600 mt-1">{formik.errors[field]}</p>
                )}
              </div>
            ))}
          </div>
          <div key="targetUsers">
            <label className="block text-sm font-semibold text-primary-dark dark:text-gray-300 capitalize" style={{ fontFamily: "VastagoGroteskSemiBold" }}>
              Target Users  <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              name={"targetUsers"}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values["targetUsers"]}
              placeholder={placeholders["targetUsers"]}
              className="mt-1 w-full rounded-lg border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:bg-gray-700 dark:text-white"
              style={{ fontFamily: "PlusJakartaSans" }}
            />
            {formik.touched["targetUsers"] && formik.errors["targetUsers"] && (
              <p className="text-sm text-red-600 mt-1">{formik.errors["targetUsers"]}</p>
            )}
          </div>
          <div key="timelineOrDeadline">
            <label className="block text-sm font-semibold text-primary-dark dark:text-gray-300 capitalize" style={{ fontFamily: "VastagoGroteskSemiBold" }}>
              Timeline / Deadline  <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name={'timelineOrDeadline'}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values["timelineOrDeadline"]}
              placeholder={placeholders["timelineOrDeadline"]}
              className="mt-1 w-full rounded-lg border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:bg-gray-700 dark:text-white"
              style={{ fontFamily: "PlusJakartaSans" }}
            />
            {formik.touched["timelineOrDeadline"] && formik.errors["timelineOrDeadline"] && (
              <p className="text-sm text-red-600 mt-1">{formik.errors["timelineOrDeadline"]}</p>
            )}
          </div>

          {/* <div>
            <label className="block text-sm font-semibold text-primary-dark dark:text-gray-300 mb-1" style={{fontFamily:"VastagoGroteskSemiBold"}}>
              Attachments
            </label>
            <div className="flex items-center space-x-4">
              <label
                htmlFor="sampleFile"
                className="cursor-pointer inline-block px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md shadow hover:bg-indigo-700 transition"
                style={{fontFamily:"VastagoGroteskSemiBold"}}
              >
                Upload File
              </label>
              <span className="text-sm text-gray-500" style={{fontFamily:"PlusJakartaSans"}}>
                {fileName || 'No file chosen'}
              </span>
              <input
                id="sampleFile"
                name="sampleFile"
                type="file"
                className="hidden"
                onChange={handleFileChange}
                multiple={true}
              />
            </div>
          </div> */}

          <div className="text-right pt-4">
            <button
              type="submit"
              disabled={!formik.isValid || loading}
              className="inline-flex items-center justify-center rounded-lg bg-primary-medium px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark focus:ring-2 focus:ring-[#bab9ff]/50"
              style={{ fontFamily: "VastagoGroteskSemiBold" }}
            >
              {loading ? "Loading.." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}