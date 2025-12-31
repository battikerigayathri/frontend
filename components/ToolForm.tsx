"use client";
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import Multiselect from "multiselect-react-dropdown";
import { serverSideAction } from "@/utils/server-action";
import { getCookie } from "cookies-next";
import { rocserverSideAction } from "@/utils/roc-backend";
import { IoArrowBack, IoArrowForward } from "react-icons/io5";


interface ToolFormValues {
  name: string;
  description: string;
  tags: string[];
  examples: string[];
  input_modes: string[];
  output_modes: string[];
  systemInstructions: string[];
  version: string;
  type: "JS" | "MCP" | "API" | "Custom";
  code: string;
  arguments: string;
  managedBy: { id: string; name: string }[];

}

interface ToolFormProps {
  onSubmit?: (values: any) => void;
  initialValues?: Partial<ToolFormValues>;
  isLoading?: boolean;
  skillData?: any
}

const ToolForm: React.FC<ToolFormProps> = ({
  onSubmit,
  initialValues = {},
  isLoading = false,
  skillData
}) => {
  const [tagInput, setTagInput] = useState<string>("");
  const [exampleInput, setExampleInput] = useState<string>("");
  const [instructionInput, setInstructionInput] = useState<string>("");
  const [isInputModeDropdownOpen, setIsInputModeDropdownOpen] =
    useState<boolean>(false);
  const [isOutputModeDropdownOpen, setIsOutputModeDropdownOpen] =
    useState<boolean>(false);
  const router = useRouter();
  const availableInputModes = [
    "text/plain",
    "text/html",
    "application/json",
    "image/png",
    "image/jpeg",
    "audio/wav",
    "video/mp4",
  ];

  const availableOutputModes = [
    "text/plain",
    "text/html",
    "application/json",
    "image/png",
    "image/jpeg",
    "audio/wav",
    "video/mp4",
  ];

  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    description: Yup.string().required("Description is required"),
    tags: Yup.array().of(Yup.string()).min(1, "At least one tag is required"),
    examples: Yup.array()
      .of(Yup.string())
      .min(1, "At least one example is required"),
    input_modes: Yup.array()
      .of(Yup.string())
      .min(1, "At least one input mode is required"),
    output_modes: Yup.array()
      .of(Yup.string())
      .min(1, "At least one output mode is required"),
    systemInstructions: Yup.array()
      .of(Yup.string())
      .min(1, "At least one system instruction is required"),
    version: Yup.string().required("Version is required"),
    type: Yup.string()
      .oneOf(["JS", "MCP", "API", "Custom"])
      .required("Type is required"),
    code: Yup.string().required("Code is required"),
    arguments: Yup.string(),

  });
  useEffect(() => {
    if (skillData?.managedBy?.length > 0) {

      const fetchUsers = async () => {
        try {
          const response = await rocserverSideAction(
            `query ListUsers($where: whereUserInput) {
              listUsers(where: $where) {
                docs {
                  id
                  email
                  firstName
                  lastName
                  role
                  roleAttribute {
                    id
                    appId {
                      id
                      slug
                    }
                    roleAttributeConfigId {
                      slug
                    }
                    value {
                      value
                    }
                  }
                }
              }
            }`,
            {
              where: {
                id: {
                  in: skillData?.managedBy?.map((item: any) => item?.$oid) || [],
                },
              },
            }
          );

          console.log("✅ managed user response", response);

          const managedUser = response?.listUsers?.docs?.map((user: any) => ({
            name: `${user.firstName} ${user.lastName}`,
            id: user.id,
          })) || [];

          formik.setFieldValue("managedBy", managedUser);
        } catch (err) {
          console.error("❌ Failed to fetch managed users:", err);
        }
      };

      fetchUsers();
    }
  }, [skillData])
  const formik = useFormik<ToolFormValues>({
    initialValues: {
      name: skillData?.name || "",
      description: skillData?.description || "",
      tags: skillData?.tags || [],
      examples: skillData?.examples || [],
      input_modes: skillData?.input_modes || [],
      output_modes: skillData?.output_modes || [],
      systemInstructions: skillData?.systemInstructions || [],
      version: skillData?.version || "1.0.0",
      type: skillData?.type || "JS",
      code: skillData?.code || "",
      arguments: JSON.stringify(skillData?.arguments, null, 2) || "",

      ...initialValues,
      managedBy: initialValues.managedBy || [],
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values: ToolFormValues) => {

      const managedByIds = await Promise.all(
        values?.managedBy?.map(async (user) => user.id) || []
      );
      const submitValues = {
        ...values,
        arguments: JSON.parse(values.arguments),
        createdBy: getCookie("userId") || "123",
        managedBy: managedByIds,
      };

      if (onSubmit) {
        await onSubmit(submitValues);
      } else {
        console.log("Form submitted:", submitValues);
      }
    },
  });

  const handleAddTag = () => {
    if (tagInput.trim() && !formik.values.tags.includes(tagInput.trim())) {
      formik.setFieldValue("tags", [...formik.values.tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    formik.setFieldValue(
      "tags",
      formik.values.tags.filter((tag) => tag !== tagToRemove),
    );
  };

  const handleAddExample = () => {
    if (
      exampleInput.trim() &&
      !formik.values.examples.includes(exampleInput.trim())
    ) {
      formik.setFieldValue("examples", [
        ...formik.values.examples,
        exampleInput.trim(),
      ]);
      setExampleInput("");
    }
  };

  const handleRemoveExample = (exampleToRemove: string) => {
    formik.setFieldValue(
      "examples",
      formik.values.examples.filter((example) => example !== exampleToRemove),
    );
  };

  const handleAddInstruction = () => {
    if (
      instructionInput.trim() &&
      !formik.values.systemInstructions.includes(instructionInput.trim())
    ) {
      formik.setFieldValue("systemInstructions", [
        ...formik.values.systemInstructions,
        instructionInput.trim(),
      ]);
      setInstructionInput("");
    }
  };

  const handleRemoveInstruction = (instructionToRemove: string) => {
    formik.setFieldValue(
      "systemInstructions",
      formik.values.systemInstructions.filter(
        (instruction) => instruction !== instructionToRemove,
      ),
    );
  };

  const handleModeToggle = (mode: string, type: "input" | "output") => {
    const field = type === "input" ? "input_modes" : "output_modes";
    const currentModes = formik.values[field];
    const updatedModes = currentModes.includes(mode)
      ? currentModes.filter((m: string) => m !== mode)
      : [...currentModes, mode];

    formik.setFieldValue(field, updatedModes);
  };

  const getSelectedModeNames = (type: "input" | "output"): string => {
    const modes =
      type === "input" ? formik.values.input_modes : formik.values.output_modes;
    return modes.join(", ");
  };

  const handleResetForm = (): void => {
    formik.resetForm();
    setTagInput("");
    setExampleInput("");
    setInstructionInput("");
    setIsInputModeDropdownOpen(false);
    setIsOutputModeDropdownOpen(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };


  const [userOptions, setUserOptions] = useState([]);
  const fetchUsers = async (query: string) => {
    const response = await rocserverSideAction(`query ListUsers($where: whereUserInput) {
  listUsers(where: $where) {
    docs {
       id
    email
    firstName
    lastName
    role
    roleAttribute {
      id
      appId {
        id
        slug
      }
      roleAttributeConfigId {
        slug
      }
      value {
        value
      }
    }
    }
  }
}`, {
      "where": {
        "OR": [
          {
            "firstName": {
              "contains": query
            }
          },
          {
            "lastName": {
              "contains": query
            }
          },
          {
            "email": {
              "contains": query
            }
          }
        ]
      }
    })
    console.log(response, "list user response")
    return response?.listUsers?.docs
      ?.filter((user: any) =>
        user?.roleAttribute?.some(
          (attr: any) =>
            attr?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" &&
            attr?.value?.value === "APPROVED"
        )
      )
      ?.map((user: any) => ({
        name: `${user.firstName} ${user.lastName}`,
        id: user.id,
      }));
    // Replace this with your actual API call
    // const response = await fetch(`/api/users?search=${query}`);
    // const data = await response.json();
    // return data.users; // assume each user is { name: string, id: string }
  };

  return (
    <div className="mx-auto max-w-full px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-start gap-3">
        {/* 🔙 Back Arrow */}
        <button
          onClick={() => window.history.back()}
          className="flex items-center text-sm text-[#bab9ff] hover:text-[#7C3AED] transition-colors gap-2"
        >
          <IoArrowBack size={20} />
          Create New Agent
        </button>
      </div>

      <div className="mb-6 flex items-end justify-between">
        <h1 className="text-3xl font-normal text-[#311C6B] dark:text-white">
          {skillData ? "Update" : "Create"} Tool
        </h1>
        <button
          type="button"
          onClick={handleResetForm}
          className="text-sm font-medium text-[#bab9ff] hover:text-[#7C3AED] underline underline-offset-4"
        >
          Reset Form
        </button>
      </div>


      {/* Form Container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl p-8 shadow-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
        <form onSubmit={formik.handleSubmit} className="contents">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-8">

            {/* Basic Information Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                Basic Information
              </h2>

              <div className="grid grid-cols-2 gap-6">
                {/* Name Field */}
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Tool Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.name}
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                    placeholder="e.g., Arithmetic Calculator"
                  />
                  {formik.touched.name && formik.errors.name && (
                    <p className="flex items-center gap-1 text-sm text-red-600">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {formik.errors.name}
                    </p>
                  )}
                </div>

                {/* Version Field */}
                <div className="space-y-2">
                  <label
                    htmlFor="version"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    Version <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="version"
                    name="version"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.version}
                    className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                    placeholder="1.0.0"
                  />
                  {formik.touched.version && formik.errors.version && (
                    <p className="flex items-center gap-1 text-sm text-red-600">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {formik.errors.version}
                    </p>
                  )}
                </div>
              </div>

              {/* Type Field */}
              {/* Type Field */}
              <div className="space-y-2 col-span-2">
                <label
                  htmlFor="type"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Implementation Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.type}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all bg-white"
                >
                  <option value="JS">JavaScript</option>
                  <option value="MCP">MCP</option>
                  <option value="API">API Integration</option>
                  <option value="Custom">Custom Implementation</option>
                </select>
                {formik.touched.type && formik.errors.type && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.type}
                  </p>
                )}
              </div>

              {/* Description Field */}
              <div className="space-y-2 col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.description}
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all placeholder-gray-300"
                  placeholder="Describe the functionality and purpose of this development tool..."
                />
                {formik.touched.description && formik.errors.description && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.description}
                  </p>
                )}
              </div>
            </div>

            {/* Tags & Examples Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                Tags & Usage Examples
              </h2>
              <div className="grid grid-cols-2 gap-6">
                {/* Tags Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Tags <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => handleKeyPress(e, handleAddTag)}
                      className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                      placeholder="Enter tag..."
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="rounded-lg bg-[#7C3AED] px-2 py-1 text-[12px] font-medium text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formik.values.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-1 text-xs font-medium text-[#7C3AED]"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-2 hover:text-[#6D28D9]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  {formik.touched.tags && formik.errors.tags && (
                    <p className="flex items-center gap-1 text-sm text-red-600">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {formik.errors.tags}
                    </p>
                  )}
                </div>

                {/* Examples Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Usage Examples <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={exampleInput}
                      onChange={(e) => setExampleInput(e.target.value)}
                      onKeyPress={(e) => handleKeyPress(e, handleAddExample)}
                      className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                      placeholder="Enter usage..."
                    />
                    <button
                      type="button"
                      onClick={handleAddExample}
                      className="rounded-lg bg-[#7C3AED] px-2 py-1 text-[12px] font-medium text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
                    >
                      + Add
                    </button>
                  </div>
                  {/* Examples list handled below */}
                  <div className="mt-2 flex flex-col gap-2">
                    {formik.values.examples.map((example, index) => (
                      <div
                        key={index}
                        className="flex items-start justify-between rounded-lg bg-[#F9FAFB] p-3 border border-gray-100"
                      >
                        <span className="text-sm text-gray-600">{example}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveExample(example)}
                          className="text-red-500 hover:text-red-700 ml-2"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  {formik.touched.examples && formik.errors.examples && (
                    <p className="flex items-center gap-1 text-sm text-red-600">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {formik.errors.examples}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* System Instructions Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                System Instructions
              </h2>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  System Instructions <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={instructionInput}
                    onChange={(e) => setInstructionInput(e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, handleAddInstruction)}
                    className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                    placeholder="Enter system instruction..."
                  />
                  <button
                    type="button"
                    onClick={handleAddInstruction}
                    className="rounded-lg bg-[#7C3AED] px-2 py-1 text-[12px] font-medium text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
                  >
                    + Add
                  </button>
                </div>
                <div className="mt-4 space-y-2">
                  {formik.values.systemInstructions.map((instruction, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between rounded-lg border border-blue-100 bg-blue-50/50 p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600">
                          {index + 1}
                        </div>
                        <span className="text-sm text-gray-700 leading-relaxed">
                          {instruction}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveInstruction(instruction)}
                        className="ml-3 text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                {formik.touched.systemInstructions && formik.errors.systemInstructions && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.systemInstructions}
                  </p>
                )}
              </div>
            </div>

            {/* Input & Output Config */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                Input & Output Configuration
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Modes */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Supported Input Formats <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsInputModeDropdownOpen(!isInputModeDropdownOpen)}
                      className="relative w-full rounded-lg border border-gray-200 px-4 py-2.5 text-left text-sm outline-none bg-white focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                    >
                      <span className={formik.values.input_modes.length === 0 ? "text-gray-400" : "text-gray-900"}>
                        {formik.values.input_modes.length === 0
                          ? "Select input formats..."
                          : `${formik.values.input_modes.length} selected`}
                      </span>
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                        <svg className={`h-4 w-4 text-gray-400 transition-transform ${isInputModeDropdownOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </span>
                    </button>
                    {isInputModeDropdownOpen && (
                      <div className="absolute z-10 mt-2 w-full rounded-lg border border-gray-100 bg-white shadow-xl max-h-60 overflow-y-auto">
                        {availableInputModes.map((mode) => (
                          <label key={mode} className="flex cursor-pointer items-center px-4 py-2 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={formik.values.input_modes.includes(mode)}
                              onChange={() => handleModeToggle(mode, "input")}
                              className="h-4 w-4 rounded border-gray-300 text-[#7C3AED] focus:ring-[#7C3AED]"
                            />
                            <span className="ml-3 text-sm text-gray-700">{mode}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {/* Output Modes */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Supported Output Formats <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsOutputModeDropdownOpen(!isOutputModeDropdownOpen)}
                      className="relative w-full rounded-lg border border-gray-200 px-4 py-2.5 text-left text-sm outline-none bg-white focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all"
                    >
                      <span className={formik.values.output_modes.length === 0 ? "text-gray-400" : "text-gray-900"}>
                        {formik.values.output_modes.length === 0
                          ? "Select output formats..."
                          : `${formik.values.output_modes.length} selected`}
                      </span>
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                        <svg className={`h-4 w-4 text-gray-400 transition-transform ${isOutputModeDropdownOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </span>
                    </button>
                    {isOutputModeDropdownOpen && (
                      <div className="absolute z-10 mt-2 w-full rounded-lg border border-gray-100 bg-white shadow-xl max-h-60 overflow-y-auto">
                        {availableOutputModes.map((mode) => (
                          <label key={mode} className="flex cursor-pointer items-center px-4 py-2 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={formik.values.output_modes.includes(mode)}
                              onChange={() => handleModeToggle(mode, "output")}
                              className="h-4 w-4 rounded border-gray-300 text-[#7C3AED] focus:ring-[#7C3AED]"
                            />
                            <span className="ml-3 text-sm text-gray-700">{mode}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>


          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-8">

            {/* Code Implementation Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                Code implementation
              </h2>
              <div className="space-y-2">
                <label
                  htmlFor="code"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Implementation Code <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <textarea
                    id="code"
                    name="code"
                    rows={12}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.code}
                    className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 font-mono text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all bg-gray-50"
                    placeholder={`// Enter your implementation code here...`}
                  />
                  <div className="absolute top-2 right-2">
                    <span className="inline-flex items-center rounded bg-gray-200 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                      {formik.values.type}
                    </span>
                  </div>
                </div>
                {formik.touched.code && formik.errors.code && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.code}
                  </p>
                )}
              </div>
            </div>

            {/* Arguments Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                Arguments (JSON)
              </h2>
              <div className="space-y-2">
                <label
                  htmlFor="arguments"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Specify the arguments for your tool as a JSON object
                </label>
                <textarea
                  id="arguments"
                  name="arguments"
                  rows={8}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.arguments}
                  className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 font-mono text-sm outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] transition-all bg-gray-50"
                  placeholder={`{\n  "a": "number",\n  "b": "number"\n}`}
                />
                {formik.touched.arguments && formik.errors.arguments && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {formik.errors.arguments}
                  </p>
                )}
              </div>
            </div>

            {/* Managed By Section */}
            <div className="space-y-6">
              <h2 className="text-lg font-medium text-[#bab9ff] border-b border-[#bab9ff]/30 pb-2">
                Managed By
              </h2>
              <div className="space-y-2">
                <Multiselect
                  options={userOptions}
                  selectedValues={formik.values.managedBy}
                  onSelect={(selectedList) =>
                    formik.setFieldValue('managedBy', selectedList)
                  }
                  onRemove={(selectedList) =>
                    formik.setFieldValue('managedBy', selectedList)
                  }
                  displayValue="name"
                  onSearch={async (query) => {
                    const results = await fetchUsers(query);
                    setUserOptions(results);
                  }}
                  placeholder="Search and select users..."
                  className="bg-white"
                  emptyRecordMsg="Type to search users"
                  style={{
                    searchBox: {
                      border: '1px solid #E5E7EB',
                      borderRadius: '0.5rem',
                      padding: '0.5rem',
                      minHeight: '42px'
                    },
                    inputField: {
                      margin: 0
                    }
                  }}
                />
              </div>
            </div>

          </div>
        </form>
      </div >

      {/* Footer Actions */}
      < div className="mt-8 flex items-center gap-4" >
        <button
          type="button"
          onClick={() => router.push("/agent/create")}
          className="rounded-lg border border-[#7C3AED] px-6 py-2.5 text-sm font-medium text-[#7C3AED] hover:bg-[#F3E8FF] transition-colors"
        >
          Go to Agent Creation
        </button>
        <button
          type="button"
          onClick={() => formik.submitForm()}
          disabled={!formik.isValid || isLoading}
          className="rounded-lg bg-[#7C3AED] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#6D28D9] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="h-4 w-4 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {skillData ? "Updating..." : "Creating..."}
            </>
          ) : (
            <>
              {skillData ? "Update Tool" : "Create Tool"}
              <IoArrowForward />
            </>
          )}
        </button>
      </div >
    </div >
  );
};

export default ToolForm;
