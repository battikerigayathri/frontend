"use client";
import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import Multiselect from "multiselect-react-dropdown";
import { serverSideAction } from "@/utils/server-action";
import { getCookie } from "cookies-next";
import { rocserverSideAction } from "@/utils/roc-backend";
import { IoArrowBack } from "react-icons/io5";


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
  managedBy: string[];

}

interface ToolFormProps {
  onSubmit?: (values: ToolFormValues) => void;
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
    <div className="mx-auto max-w-5xl px-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-start gap-3">
        {/* 🔙 Back Arrow */}
        <button
          onClick={() => window.history.back()}
          className="flex items-center text-black dark:text-white hover:text-primary transition-colors"
        >
          <IoArrowBack size={26} />
        </button>

        <h1 className="text-3xl font-normal text-black">
          {skillData ? "Update" : "Create New"} Tool
        </h1>
      </div>


      {/* Form Container */}
      <div className="">
        <form onSubmit={formik.handleSubmit} className="p-8">
          {/* Basic Information Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30">
              Basic Information
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Name Field */}
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="block text-sm font-normal text-black dark:text-gray-300"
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
                  className="focus:ring-opacity-20 block w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="e.g., Arithmetic Calculator"
                />
                {formik.touched.name && formik.errors.name && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.name}
                  </p>
                )}
              </div>

              {/* Version Field */}
              <div className="space-y-2">
                <label
                  htmlFor="version"
                  className="block text-sm font-normal text-black dark:text-gray-300"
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
                  className="focus:ring-opacity-20 block w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="e.g., 1.0.0"
                />
                {formik.touched.version && formik.errors.version && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.version}
                  </p>
                )}
              </div>

              {/* Type Field */}
              <div className="space-y-2">
                <label
                  htmlFor="type"
                  className="block text-sm font-normal text-black dark:text-gray-300"
                >
                  Implementation Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.type}
                  className="focus:ring-opacity-20 block w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-black transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-primary-medium"
                >
                  <option value="JS">JavaScript</option>
                  <option value="MCP">MCP</option>
                  <option value="API">API Integration</option>
                  <option value="Custom">Custom Implementation</option>
                </select>
                {formik.touched.type && formik.errors.type && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.type}
                  </p>
                )}
              </div>

              {/* Description Field */}
              <div className="space-y-2 lg:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-normal text-black dark:text-gray-300"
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
                  className="focus:ring-opacity-20 block w-full resize-none rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                  placeholder="Describe the functionality and purpose of this development tool..."
                />
                {formik.touched.description && formik.errors.description && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tags & Examples Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30">
              Tags & Usage Examples
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Tags Field */}
              <div className="space-y-2">
                <label className="block text-sm font-normal text-black dark:text-gray-300">
                  Tags <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, handleAddTag)}
                    className="focus:ring-opacity-20 flex-1 rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                    placeholder="Enter tag and press Enter"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="rounded-md bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF]
             px-4 py-3 text-white font-medium
             transition-all duration-300 hover:opacity-90 
             focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none"
                  >
                    Add
                  </button>

                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {formik.values.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-full bg-[#bab9ff]/30 px-3 py-1 text-xs font-medium text-primary-dark dark:bg-primary-dark/30 dark:text-[#bab9ff]"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-2 text-black hover:text-black dark:text-[#bab9ff] dark:hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                {formik.touched.tags && formik.errors.tags && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.tags}
                  </p>
                )}
              </div>

              {/* Examples Field */}
              <div className="space-y-2">
                <label className="block text-sm font-normal text-black dark:text-gray-300">
                  Usage Examples <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={exampleInput}
                    onChange={(e) => setExampleInput(e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, handleAddExample)}
                    className="focus:ring-opacity-20 flex-1 rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-sm text-primary-dark placeholder-gray-500 transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-medium"
                    placeholder="Enter usage example and press Enter"
                  />
                  <button
                    type="button"
                    onClick={handleAddExample}
                    className="rounded-md bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF]
             px-4 py-3 text-white font-medium
             transition-all duration-300 hover:opacity-90 
             focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {formik.values.examples.map((example, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg bg-[#bab9ff]/10 p-3 dark:bg-gray-700"
                    >
                      <span className="font-mono text-sm text-black dark:text-gray-300">
                        {example}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveExample(example)}
                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                {formik.touched.examples && formik.errors.examples && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.examples}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Input/Output Configuration Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30">
              Input & Output Configuration
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Input Modes */}
              <div className="space-y-2">
                <label className="block text-sm font-normal text-black dark:text-gray-300">
                  Supported Input Formats{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setIsInputModeDropdownOpen(!isInputModeDropdownOpen)
                    }
                    className="focus:ring-opacity-20 relative w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-left text-sm text-primary-dark transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-primary-medium"
                  >
                    <span
                      className={
                        formik.values.input_modes.length === 0
                          ? "text-gray-500 dark:text-gray-400"
                          : ""
                      }
                    >
                      {formik.values.input_modes.length === 0
                        ? "Select input formats..."
                        : `${formik.values.input_modes.length} format(s) selected: ${getSelectedModeNames("input")}`}
                    </span>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                      <svg
                        className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${isInputModeDropdownOpen ? "rotate-180" : ""
                          }`}
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                  </button>

                  {isInputModeDropdownOpen && (
                    <div className="absolute z-10 mt-2 w-full rounded-lg border border-[#bab9ff]/30 bg-white shadow-lg shadow-primary-medium/10 dark:border-gray-600 dark:bg-gray-700">
                      <div className="max-h-60 overflow-y-auto p-2">
                        {availableInputModes.map((mode) => (
                          <label
                            key={mode}
                            className="flex cursor-pointer items-center rounded-md px-3 py-2 transition-colors duration-150 hover:bg-[#bab9ff]/10 dark:hover:bg-gray-600"
                          >
                            <input
                              type="checkbox"
                              checked={formik.values.input_modes.includes(mode)}
                              onChange={() => handleModeToggle(mode, "input")}
                              className="h-4 w-4 rounded border-[#bab9ff]/30 text-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-500 dark:bg-gray-600 dark:focus:ring-primary-medium"
                            />
                            <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                              {mode}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {formik.touched.input_modes && formik.errors.input_modes && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.input_modes}
                  </p>
                )}
              </div>

              {/* Output Modes */}
              <div className="space-y-2">
                <label className="block text-sm font-normal text-black dark:text-gray-300">
                  Supported Output Formats{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setIsOutputModeDropdownOpen(!isOutputModeDropdownOpen)
                    }
                    className="focus:ring-opacity-20 relative w-full rounded-md border border-[#bab9ff]/30 bg-white px-4 py-3 text-left text-sm text-primary-dark transition-colors duration-200 focus:border-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-primary-medium"
                  >
                    <span
                      className={
                        formik.values.output_modes.length === 0
                          ? "text-gray-500 dark:text-gray-400"
                          : ""
                      }
                    >
                      {formik.values.output_modes.length === 0
                        ? "Select output formats..."
                        : `${formik.values.output_modes.length} format(s) selected: ${getSelectedModeNames("output")}`}
                    </span>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                      <svg
                        className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${isOutputModeDropdownOpen ? "rotate-180" : ""
                          }`}
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                  </button>

                  {isOutputModeDropdownOpen && (
                    <div className="absolute z-10 mt-2 w-full rounded-lg border border-[#bab9ff]/30 bg-white shadow-lg shadow-primary-medium/10 dark:border-gray-600 dark:bg-gray-700">
                      <div className="max-h-60 overflow-y-auto p-2">
                        {availableOutputModes.map((mode) => (
                          <label
                            key={mode}
                            className="flex cursor-pointer items-center rounded-md px-3 py-2 transition-colors duration-150 hover:bg-[#bab9ff]/10 dark:hover:bg-gray-600"
                          >
                            <input
                              type="checkbox"
                              checked={formik.values.output_modes.includes(
                                mode,
                              )}
                              onChange={() => handleModeToggle(mode, "output")}
                              className="h-4 w-4 rounded border-[#bab9ff]/30 text-primary-medium focus:ring-2 focus:ring-[#bab9ff]/50 dark:border-gray-500 dark:bg-gray-600 dark:focus:ring-primary-medium"
                            />
                            <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                              {mode}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {formik.touched.output_modes && formik.errors.output_modes && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.output_modes}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* System Instructions Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30">
              System Instructions
            </h2>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                System Instructions <span className="text-red-500">*</span>
              </label>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Define how the system should behave when using this tool
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={instructionInput}
                  onChange={(e) => setInstructionInput(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleAddInstruction)}
                  className="focus:ring-opacity-20 flex-1 rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-500 transition-colors duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500"
                  placeholder="Enter system instruction and press Enter"
                />
                <button
                  type="button"
                  onClick={handleAddInstruction}
                  className="rounded-md bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF]
             px-4 py-3 text-white font-medium
             transition-all duration-300 hover:opacity-90 
             focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 focus:outline-none"
                >
                  Add
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {formik.values.systemInstructions.map((instruction, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-800">
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-300">
                          {index + 1}
                        </span>
                      </div>
                      <span className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                        {instruction}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveInstruction(instruction)}
                      className="ml-3 flex-shrink-0 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
              {formik.touched.systemInstructions &&
                formik.errors.systemInstructions && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formik.errors.systemInstructions}
                  </p>
                )}
            </div>
          </div>

          {/* Code Implementation Section */}
          <div className="mb-8">
            <h2 className="mb-6 border-b border-[#bab9ff]/30 pb-3 text-xl font-normal 
             bg-gradient-to-r from-[#8B5CF6] to-[#D946EF] bg-clip-text text-transparent 
             dark:border-primary-dark/30">
              Code Implementation
            </h2>
            <div className="space-y-2">
              <label
                htmlFor="code"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >
                Implementation Code <span className="text-red-500">*</span>
              </label>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Write the code that implements this tool's functionality
              </p>
              <div className="relative">
                <textarea
                  id="code"
                  name="code"
                  rows={12}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.code}
                  className="focus:ring-opacity-20 block w-full resize-none rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 font-mono text-sm text-gray-900 placeholder-gray-500 transition-colors duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500"
                  placeholder={`// Enter your implementation code here
// Example for JavaScript:
function subtract(a, b) {
  return a - b;
}

// Example usage:
// subtract(5, 3) returns 2`}
                />
                <div className="absolute top-2 right-2">
                  <span className="inline-flex items-center rounded bg-gray-200 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                    {formik.values.type}
                  </span>
                </div>
              </div>
              {formik.touched.code && formik.errors.code && (
                <p className="flex items-center gap-1 text-sm text-red-600">
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {formik.errors.code}
                </p>
              )}
            </div>
          </div>
          <div className="mb-8">
            <div className="space-y-2">
              <label
                htmlFor="arguments"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300"
              >
                Arguments (JSON)
              </label>
              <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
                Specify the arguments for your tool as a JSON object.
              </p>
              <div className="relative">
                <textarea
                  id="arguments"
                  name="arguments"
                  rows={8}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.arguments}
                  className="focus:ring-opacity-20 block w-full resize-none rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 font-mono text-sm text-gray-900 placeholder-gray-500 transition-colors duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500"
                  placeholder={`{
  "a": "number",
  "b": "number"
}`}
                />
              </div>
              {formik.touched.arguments && formik.errors.arguments && (
                <p className="flex items-center gap-1 text-sm text-red-600">
                  <svg
                    className="h-4 w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {formik.errors.arguments}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-2 lg:col-span-2">
            <label
              htmlFor="roles"
              className="block text-sm font-semibold text-black dark:text-gray-300 "
            >
              ManagedBy
            </label>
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
            />
          </div>
          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 border-t border-[#bab9ff]/30 pt-6 dark:border-primary-dark/30">
            <button
              type="button"
              onClick={handleResetForm}
              className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-transparent 
                   bg-clip-text bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
                   dark:bg-gray-700 border-2 border-[#D946EF]/30"
            >
              Reset Form
            </button>
            <button
              type="button"
              onClick={() => router.push("/agent/create")}
              className="focus:ring-opacity-20 rounded-lg border border-[#bab9ff]/30 bg-white px-6 py-3 text-sm font-semibold 
             transition-all duration-200 hover:bg-[#bab9ff]/10 focus:ring-2 focus:ring-[#bab9ff]/50 
             dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600"
            >
              <span className="bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] bg-clip-text text-transparent">
                Go to Ageent Create
              </span>
            </button>
            <button
              type="submit"
              disabled={!formik.isValid || isLoading}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg 
              bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] 
              px-8 py-3 text-sm font-medium text-white 
              transition-all duration-300 hover:scale-105 hover:opacity-90 
              hover:shadow-lg hover:shadow-[#A855F7]/30 
              focus:ring-2 focus:ring-[#bab9ff]/50 focus:ring-opacity-20 
              disabled:cursor-not-allowed disabled:opacity-50`}            >
              {isLoading ? (
                <>
                  <svg
                    className="mr-2 h-4 w-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {skillData ? "Updating..." : "Creating..."}
                </>
              ) : (
                skillData ? "Update Tool" : "Create Tool"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ToolForm;
