"use client";
import React, { useEffect, useState, useRef } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import Multiselect from "multiselect-react-dropdown";
import { serverSideAction } from "@/utils/server-action";
import { getCookie } from "cookies-next";
import { rocserverSideAction } from "@/utils/roc-backend";
import { IoArrowBack, IoArrowForward } from "react-icons/io5";
import { FiArrowLeft, FiMaximize, FiMinimize } from "react-icons/fi";
import Editor from "@monaco-editor/react";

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
  skillData?: any;
}

const ToolForm: React.FC<ToolFormProps> = ({
  onSubmit,
  initialValues = {},
  isLoading = false,
  skillData,
}) => {
  const [tagInput, setTagInput] = useState<string>("");
  const [exampleInput, setExampleInput] = useState<string>("");
  const [instructionInput, setInstructionInput] = useState<string>("");
  const [isInputModeDropdownOpen, setIsInputModeDropdownOpen] =
    useState<boolean>(false);
  const [isOutputModeDropdownOpen, setIsOutputModeDropdownOpen] =
    useState<boolean>(false);
  const [fullScreenEditor, setFullScreenEditor] = useState<"code" | "arguments" | null>(null);
  const router = useRouter();

  const inputDropdownRef = useRef(null);
  const outputDropdownRef = useRef(null);

  const ArrowSpinner = () => (
    <svg
      className="h-4 w-4 animate-spin text-white"
      xmlns="http://www.w3.org/2000/svg"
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
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        inputDropdownRef.current &&
        !inputDropdownRef.current.contains(event.target)
      ) {
        setIsInputModeDropdownOpen(false);
      }

      if (
        outputDropdownRef.current &&
        !outputDropdownRef.current.contains(event.target)
      ) {
        setIsOutputModeDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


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
                  in:
                    skillData?.managedBy?.map((item: any) => item?.$oid) || [],
                },
              },
            },
          );

          console.log("✅ managed user response", response);

          const managedUser =
            response?.listUsers?.docs?.map((user: any) => ({
              name: `${user.firstName} ${user.lastName}`,
              id: user.id,
              email: user.email,
            })) || [];

          formik.setFieldValue("managedBy", managedUser);
        } catch (err) {
          console.error("❌ Failed to fetch managed users:", err);
        }
      };

      fetchUsers();
    }
  }, [skillData]);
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
        values?.managedBy?.map(async (user) => user.id) || [],
      );
      const submitValues = {
        ...values,
        arguments: JSON.parse(values.arguments),
        createdBy: getCookie("userId") || "123",
        managedBy: managedByIds,
      };

      if (onSubmit) {
        await onSubmit(submitValues);
        setTimeout(() => { router.push("/skill"); }, 1000);
      } else {
        console.log("Form submitted:", submitValues);
        router.push("/skill");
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
          OR: [
            {
              firstName: {
                contains: query,
              },
            },
            {
              lastName: {
                contains: query,
              },
            },
            {
              email: {
                contains: query,
              },
            },
          ],
        },
      },
    );
    console.log(response, "list user response");
    return response?.listUsers?.docs
      ?.filter((user: any) =>
        user?.roleAttribute?.some(
          (attr: any) =>
            attr?.roleAttributeConfigId?.slug === "VGEN_AI_ADMIN" &&
            attr?.value?.value === "APPROVED",
        ),
      )
      ?.map((user: any) => ({
        name: `${user.firstName} ${user.lastName}`,
        id: user.id,
        email: user.email,
      }));
    // Replace this with your actual API call
    // const response = await fetch(`/api/users?search=${query}`);
    // const data = await response.json();
    // return data.users; // assume each user is { name: string, id: string }
  };
  const isDark =
  typeof window !== "undefined" &&
  document.documentElement.classList.contains("dark");

  return (
    <div className="mx-auto w-full px-4 dark:bg-[#0B0B14]">

      {/* <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        
        <button
          onClick={() => router.push("/skill")}
          className="flex items-center gap-2 text-[12px] text-[#AB85FF] transition-colors hover:text-[#7C3AED] cursor-pointer"
        >
          <IoArrowBack size={20} />
          Create New Agent
        </button>
      </div> */}

      {/* Form Container */}
      <div className="rounded-[20px] border border-gray-100 dark:border-[#313131] bg-white dark:bg-[#212121] shadow-[0px_10px_20px_-4px_rgba(126,67,255,0.06)]">
        <div className="flex items-center justify-between border-b border-[#F2ECFF] px-4 py-5 mb-4 dark:border-[#313131]">
          {/* Left: Arrow + Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/skill")}
              className="
        flex h-7 w-7 items-center justify-center
        rounded-full
        border border-[#F2ECFF]
        text-[#AB85FF]
        transition
        hover:bg-gray-100
        hover:translate-x-0.5
        dark:border-[#313131]
        dark:text-[#A1A1AA]
        dark:hover:bg-[#2A1D4A]
      "
              title="Go to Agents"
            >
              <FiArrowLeft className="h-4 w-4" />
            </button>

            <h1 className="text-[18px] font-bold text-[#AB85FF] dark:text-[#AFAFAF]">
              {skillData ? "Update" : "Create"} Tool
            </h1>
          </div>

          {/* Right: Reset */}
          <button
            type="button"
            onClick={handleResetForm}
            className="text-[12px] text-[#AB85FF] underline underline-offset-4 hover:opacity-80 dark:text-[#AFAFAF] cursor-pointer"
          >
            Reset Form
          </button>
        </div>
        <div className="grid grid-cols-1 gap-8 px-4 sm:px-6 xl:grid-cols-2 lg:gap-12 lg:px-8 dark:border-gray-700 dark:bg-[#212121] rounded-[20px]">
          <form onSubmit={formik.handleSubmit} className="contents">
            {/* LEFT COLUMN */}
            <div className="flex flex-col gap-8">
              {/* Basic Information Section */}
              <div className="space-y-6">
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  Basic Information
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                  {/* Name Field */}
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]"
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
                      className="w-full rounded-md border border-[#E0E3EA] px-4 py-2.5 text-[12px] placeholder-[#A894D1] dark:placeholder-white dark:text-white dark:bg-[#373838] dark:border-[#313131] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white"
                      placeholder="e.g., Arithmetic Calculator"
                    />
                    {formik.touched.name && formik.errors.name && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                      className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]"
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
                      className="w-full rounded-md border border-[#E0E3EA] px-4 py-2.5 text-[12px] placeholder-[#A894D1] dark:placeholder-white dark:text-white dark:bg-[#373838] dark:border-[#313131] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white"
                      placeholder="1.0.0"
                    />
                    {formik.touched.version && formik.errors.version && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                </div>

                {/* Type Field */}
                <div className="col-span-2 space-y-2">
                  <label
                    htmlFor="type"
                    className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]"
                  >
                    Implementation Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="type"
                    name="type"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.type}
                    className="w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-2.5 text-[12px] text-[#201140] dark:placeholder-white dark:text-white dark:bg-[#373838] dark:border-[#313131] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white"
                  >
                    <option value="JS">JavaScript</option>
                    <option value="MCP">MCP</option>
                    <option value="API">API Integration</option>
                    <option value="Custom">Custom Implementation</option>
                  </select>
                  {formik.touched.type && formik.errors.type && (
                    <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                <div className="col-span-2 space-y-2">
                  <label
                    htmlFor="description"
                    className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]"
                  >
                    Description <span className="text-red-500">*</span>
                  </label>
                  <div className="relative h-[120px] w-full overflow-hidden rounded-md border border-[#E0E3EA] transition-all focus-within:border-[#7C3AED] focus-within:ring-1 focus-within:ring-[#7C3AED] dark:border-[#313131] dark:focus-within:border-white dark:focus-within:ring-white">
                    <Editor
                      height="100%"
                      language="plaintext"
                      theme={isDark ? "vs-dark" : "light"}
                      value={formik.values.description}
                      onChange={(value) => formik.setFieldValue("description", value || "")}
                      onMount={(editor) => {
                        editor.onDidBlurEditorWidget(() => formik.setFieldTouched("description", true));
                      }}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 12,
                        scrollBeyondLastLine: false,
                        wordWrap: "on",
                        lineNumbers: "on",
                        padding: { top: 10, bottom: 10 },
                        renderLineHighlight: "none",
                        overviewRulerBorder: false,
                        hideCursorInOverviewRuler: true,
                        scrollbar: { vertical: "hidden", horizontal: "hidden" },
                      }}
                    />
                  </div>
                  {formik.touched.description && formik.errors.description && (
                    <p className="flex items-center gap-1 text-[12px] text-red-600">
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

              {/* Tags & Examples Section */}
              <div className="space-y-6">
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  Tags & Usage Examples
                </h2>
                <div className="flex flex-col gap-4 sm:gap-6">
                  {/* Tags Field */}
                  <div className="space-y-2">
                    <label className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]">
                      Tags <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, handleAddTag)}
                        className="flex-1 rounded-md border border-[#E0E3EA] px-4 py-2.5 text-[12px] placeholder-[#A894D1] dark:placeholder-white dark:text-white dark:bg-[#373838] dark:border-[#313131] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white"
                        placeholder="Enter tag..."
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-[#373838] dark:to-[#373838] dark:shadow-black dark:hover:shadow-none px-2 py-1 text-[12px] font-medium whitespace-nowrap text-white shadow-[0px_3.34px_5px_-3.34px_rgba(126,67,255,0.4),_0px_8.34px_12.51px_-2.5px_rgba(126,67,255,0.4)] transition-all duration-300 hover:opacity-90 focus:ring-2 focus:ring-[#bab9ff]/50 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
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
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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
                    <label className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]">
                      Usage Examples <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={exampleInput}
                        onChange={(e) => setExampleInput(e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, handleAddExample)}
                        className="flex-1 rounded-md border border-[#E0E3EA] px-4 py-2.5 text-[12px] placeholder-[#A894D1] dark:placeholder-white dark:text-white dark:bg-[#373838] dark:border-[#313131] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white"
                        placeholder="Enter usage..."
                      />
                      <button
                        type="button"
                        onClick={handleAddExample}
                        className="rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-[#373838] dark:to-[#373838] dark:shadow-black dark:hover:shadow-none px-2 py-1 text-[12px] font-medium whitespace-nowrap text-white shadow-[0px_3.34px_5px_-3.34px_rgba(126,67,255,0.4),_0px_8.34px_12.51px_-2.5px_rgba(126,67,255,0.4)] transition-all duration-300 hover:opacity-90 focus:ring-2 focus:ring-[#bab9ff]/50 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                    {/* Examples list handled below */}
                    <div className="mt-2 flex flex-col gap-2">
                      {formik.values.examples.map((example, index) => (
                        <div
                          key={index}
                          className="flex items-start justify-between rounded-lg border border-gray-100 bg-[#F9FAFB] p-3"
                        >
                          <span className="text-[12px] text-gray-600">
                            {example}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveExample(example)}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    {formik.touched.examples && formik.errors.examples && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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

              {/* System Instructions Section */}
              <div className="space-y-6">
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  System Instructions
                </h2>
                <div className="space-y-2">
                  <label className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]">
                    System Instructions <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={instructionInput}
                      onChange={(e) => setInstructionInput(e.target.value)}
                      onKeyPress={(e) =>
                        handleKeyPress(e, handleAddInstruction)
                      }
                      className="flex-1 rounded-md border border-[#E0E3EA] px-4 py-2.5 text-[12px] placeholder-[#A894D1] dark:placeholder-white dark:text-white dark:bg-[#373838] dark:border-[#313131] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white"
                      placeholder="Enter system instruction..."
                    />
                    <button
                      type="button"
                      onClick={handleAddInstruction}
                      className="rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-[#373838] dark:to-[#373838] dark:shadow-black dark:hover:shadow-none px-2 py-1 text-[12px] font-medium whitespace-nowrap text-white shadow-[0px_3.34px_5px_-3.34px_rgba(126,67,255,0.4),_0px_8.34px_12.51px_-2.5px_rgba(126,67,255,0.4)] transition-all duration-300 hover:opacity-90 focus:ring-2 focus:ring-[#bab9ff]/50 cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="mt-4 space-y-2">
                    {formik.values.systemInstructions.map(
                      (instruction, index) => (
                        <div
                          key={index}
                          className="flex items-start justify-between rounded-lg border border-blue-100 bg-blue-50/50 p-3"
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600">
                              {index + 1}
                            </div>
                            <span className="text-[12px] leading-relaxed text-gray-700">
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
                      ),
                    )}
                  </div>
                  {formik.touched.systemInstructions &&
                    formik.errors.systemInstructions && (
                      <p className="flex items-center gap-1 text-[12px] text-red-600">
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

              {/* Input & Output Config */}
              <div className="space-y-6">
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  Input & Output Configuration
                </h2>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Input Modes */}
                  <div className="space-y-2">
                    <label className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]">
                      Supported Input Formats{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative" ref={inputDropdownRef}>
                      <button
                        type="button"
                        onClick={() =>
                          setIsInputModeDropdownOpen(!isInputModeDropdownOpen)
                        }
                        className="relative w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-2.5 text-left text-[12px] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white dark:border-[#313131] dark:bg-[#373838]"
                      >
                        <span
                          className={
                            formik.values.input_modes.length === 0
                              ? "text-[#A894D1] text-[12px] dark:text-white"
                              : "text-gray-900 text-[12px]"
                          }
                        >
                          {formik.values.input_modes.length === 0
                            ? "Select input formats..."
                            : `${formik.values.input_modes.length} selected`}
                        </span>
                        <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <svg
                            className={`h-4 w-4 text-gray-400 transition-transform ${isInputModeDropdownOpen ? "rotate-180" : ""}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </span>
                      </button>
                      {isInputModeDropdownOpen && (
                        <div className="absolute z-20 bottom-full mb-2 w-full rounded-lg border border-gray-100 bg-white shadow-xl dark:border-[#313131] dark:bg-[#373838]">

                          {/* List */}
                          <div className="max-h-48 overflow-y-auto">
                            {availableInputModes.map((mode) => (
                              <label
                                key={mode}
                                className="flex cursor-pointer items-center px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-600"
                              >
                                <input
                                  type="checkbox"
                                  checked={formik.values.input_modes.includes(mode)}
                                  onChange={() => handleModeToggle(mode, "input")}
                                  className="h-4 w-4 rounded border-gray-300 text-[#7C3AED] dark:text-white focus:ring-[#7C3AED] dark:border-[#313131] dark:bg-gray-600"
                                />
                                <span className="ml-3 text-[12px] text-gray-700 dark:text-white">{mode}</span>
                              </label>
                            ))}
                          </div>

                          {/* Footer */}
                          <div className="flex justify-end border-t border-gray-200 px-3 py-2">
                            <button
                              type="button"
                              onClick={() => setIsInputModeDropdownOpen(false)}
                              className="rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-black dark:to-black px-3 py-1.5 text-[12px] font-medium text-white cursor-pointer"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                  {/* Output Modes */}
                  <div className="space-y-2">
                    <label className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]">
                      Supported Output Formats{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative" ref={outputDropdownRef}>
                      <button
                        type="button"
                        onClick={() =>
                          setIsOutputModeDropdownOpen(!isOutputModeDropdownOpen)
                        }
                        className="relative w-full rounded-md border border-[#E0E3EA] bg-white px-4 py-2.5 text-left text-[12px] transition-all outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] dark:focus:border-white dark:focus:ring-white dark:border-[#313131] dark:bg-[#373838]"
                      >
                        <span
                          className={
                            formik.values.output_modes.length === 0
                              ? "text-[#A894D1] text-[12px] dark:text-white"
                              : "text-gray-900 text-[12px]"
                          }
                        >
                          {formik.values.output_modes.length === 0
                            ? "Select output formats..."
                            : `${formik.values.output_modes.length} selected`}
                        </span>
                        <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <svg
                            className={`h-4 w-4 text-gray-400 transition-transform ${isOutputModeDropdownOpen ? "rotate-180" : ""}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </span>
                      </button>
                      {isOutputModeDropdownOpen && (
                        <div className="absolute z-20 bottom-full mb-2 w-full rounded-lg border border-gray-100 bg-white shadow-xl dark:focus:border-white dark:focus:ring-white dark:border-[#313131] dark:bg-[#373838]">

                          {/* List */}
                          <div className="max-h-48 overflow-y-auto">
                            {availableOutputModes.map((mode) => (
                              <label
                                key={mode}
                                className="flex cursor-pointer items-center px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-600"
                              >
                                <input
                                  type="checkbox"
                                  checked={formik.values.output_modes.includes(mode)}
                                  onChange={() => handleModeToggle(mode, "output")}
                                  className="h-4 w-4 rounded border-gray-300 text-[#7C3AED] focus:ring-[#7C3AED] dark:text-white"
                                />
                                <span className="ml-3 text-[12px] text-gray-700 dark:text-white">{mode}</span>
                              </label>
                            ))}
                          </div>

                          {/* Footer */}
                          <div className="flex justify-end border-t border-gray-200 px-3 py-2">
                            <button
                              type="button"
                              onClick={() => setIsOutputModeDropdownOpen(false)}
                              className="rounded-md bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-black dark:to-black px-3 py-1.5 text-[12px] font-medium text-white cursor-pointer"
                            >
                              Done
                            </button>
                          </div>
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
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  Code implementation
                </h2>
                <div className="space-y-2">
                  <label
                    htmlFor="code"
                    className="block text-[12px] font-medium text-[#201140] dark:text-[#A1A1AA]"
                  >
                    Implementation Code <span className="text-red-500">*</span>
                  </label>
                  <div className="relative overflow-hidden rounded-md border border-[#E0E3EA] bg-[#FFFFFF] transition-all focus-within:border-[#7C3AED] focus-within:ring-1 focus-within:ring-[#7C3AED] dark:border-[#313131] dark:bg-[#373838] dark:focus-within:border-white dark:focus-within:ring-white h-[300px] w-full">

                    <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
                      <span className="inline-flex items-center rounded bg-gray-200 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-[#A1A1AA]">
                        {formik.values.type}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFullScreenEditor(fullScreenEditor === "code" ? null : "code")}
                        className="inline-flex cursor-pointer items-center justify-center rounded bg-gray-200 p-1 text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-[#A1A1AA] dark:hover:bg-gray-600"
                        title="Toggle Fullscreen"
                      >
                        {fullScreenEditor === "code" ? <FiMinimize size={14} /> : <FiMaximize size={14} />}
                      </button>
                    </div>

                    <Editor
                      height="100%"
                      language={formik.values.type === "JS" ? "javascript" : "plaintext"}
                      theme={isDark ? "vs-dark" : "light"}
                      value={formik.values.code}
                      onChange={(value) => formik.setFieldValue("code", value || "")}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 12,
                        scrollBeyondLastLine: false,
                        padding: { top: 36, bottom: 12 }, // Prevents text hiding behind the buttons
                      }}
                    />
                  </div>
                  {formik.touched.code && formik.errors.code && (
                    <p className="flex items-center gap-1 text-[12px] text-red-600">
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

              {/* Arguments Section */}
              <div className="space-y-6">
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  Arguments (JSON)
                </h2>
                <div className="space-y-2">
                  <label
                    htmlFor="arguments"
                    className="block text-[12px] font-medium text-gray-700 dark:text-[#A1A1AA]"
                  >
                    Specify the arguments for your tool as a JSON object
                  </label>
                  <div className="relative h-[200px] w-full overflow-hidden rounded-md border border-[#E0E3EA] transition-all focus-within:border-[#7C3AED] focus-within:ring-1 focus-within:ring-[#7C3AED] dark:border-[#313131] dark:focus-within:border-white dark:focus-within:ring-white">
                    <button
                      type="button"
                      onClick={() => setFullScreenEditor(fullScreenEditor === "arguments" ? null : "arguments")}
                      className="absolute right-2 top-2 z-10 inline-flex cursor-pointer items-center justify-center rounded bg-gray-200 p-1 text-gray-700 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-[#A1A1AA] dark:hover:bg-gray-600"
                      title="Toggle Fullscreen"
                    >
                      {fullScreenEditor === "arguments" ? <FiMinimize size={14} /> : <FiMaximize size={14} />}
                    </button>
                    <Editor
                      height="100%"
                      language="json"
                      theme={isDark ? "vs-dark" : "light"}
                      value={formik.values.arguments}
                      onChange={(value) => formik.setFieldValue("arguments", value || "")}
                      options={{
                        minimap: { enabled: false },
                        fontSize: 12,
                        formatOnPaste: true,
                        scrollBeyondLastLine: false,
                        padding: { top: 12, bottom: 12 },
                      }}
                    />
                  </div>
                  {formik.touched.arguments && formik.errors.arguments && (
                    <p className="flex items-center gap-1 text-[12px] text-red-600">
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

              {/* Managed By Section */}
              <div className="space-y-6">
                <h2 className="border-b border-[#E0E3EA] dark:border-[#313131] pb-2 text-[14px] font-medium text-[#AB85FF] dark:text-[#EDEDED]">
                  Admin
                </h2>
                <div className="space-y-2">
                  <Multiselect
                    options={userOptions}
                    selectedValues={formik.values.managedBy}
                    onSelect={(selectedList) =>
                      formik.setFieldValue("managedBy", selectedList)
                    }
                    onRemove={(selectedList) =>
                      formik.setFieldValue("managedBy", selectedList)
                    }
                    displayValue="name"
                    onSearch={async (query) => {
                      const results = await fetchUsers(query);
                      setUserOptions(results);
                    }}
                    placeholder="Search and select users..."
                    emptyRecordMsg="Type to search users"
                    style={{
                      searchBox: {
                        backgroundColor: isDark ? "#373838" : "#ffffff",
                        color: isDark ? "#ffffff" : "#A894D1",
                        border: isDark
                          ? "1px solid #313131"
                          : "1px solid rgba(186,185,255,0.3)",
                        borderRadius: "0.375rem",
                        padding: "12px 16px",
                        fontSize: "12px",
                      },
                      placeholder: {
                        color: isDark ? "#A1A1AA" : "#A894D1",
                        opacity: 1,
                      },
                      optionContainer: {
                        backgroundColor: isDark ? "#373838" : "#ffffff",
                        border: isDark ? "1px solid #313131" : "1px solid #E5E7EB",
                      },
                      option: {
                        backgroundColor: isDark ? "#373838" : "#ffffff",
                        color: isDark ? "#ffffff" : "#111827",
                      },
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => router.push("/agent/create")}
                className="rounded-md border border-[#7E43FF] bg-[#FFFFFF] dark:border-black dark:text-black dark:hover:bg-gray-100 px-6 py-2.5 text-[12px] font-medium text-[#7C3AED] transition-colors hover:bg-[#F3E8FF] cursor-pointer"
              >
                Go to Agent Creation
              </button>
              <button
                type="button"
                onClick={() => formik.submitForm()}
                disabled={!formik.isValid || isLoading}
                className="flex items-center justify-center gap-2 rounded-md bg-[#7C3AED] bg-gradient-to-r from-[#5F32BF] to-[#7E43FF] dark:from-[#373838] dark:to-[#373838] dark:shadow-black dark:hover:shadow-none px-6 py-2.5 text-[12px] font-medium text-white shadow-[0px_3.34px_5px_-3.34px_rgba(126,67,255,0.4),_0px_8.34px_12.51px_-2.5px_rgba(126,67,255,0.4)] cursor-pointer transition-all duration-300 hover:scale-105 hover:opacity-90 hover:shadow-lg hover:shadow-[#A855F7]/30 focus:ring-2 focus:ring-[#bab9ff]/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {skillData ? "Update Tool" : "Create Tool"}
                {isLoading ? <ArrowSpinner /> : <IoArrowForward />}
              </button>
            </div>
          </form>
        </div>
      </div>
      {/* Fullscreen Editor Modal */}
      {fullScreenEditor && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative flex h-[calc(100vh-4rem)] w-[calc(100vw-4rem)] flex-col overflow-hidden rounded-xl border border-[#313131] bg-[#1e1e1e] shadow-2xl">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#313131] bg-white dark:bg-[#252525] px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-medium text-black dark:text-white">
                  {fullScreenEditor === "code" ? "Implementation Code" : "Arguments (JSON)"}
                </span>
                <span className="inline-flex items-center rounded bg-gray-300 dark:bg-gray-700 px-2 py-0.5 text-xs text-black dark:text-gray-300">
                  {fullScreenEditor === "code" ? formik.values.type : "JSON"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFullScreenEditor(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-white dark:bg-gray-700 px-3 py-1.5 text-xs text-black dark:text-gray-300 hover:bg-gray-300"
              >
                <FiMinimize size={13} />
                Exit Fullscreen
              </button>
            </div>

            {/* Editor */}
            <div className="flex-1 overflow-hidden">
              <Editor
                height="100%"
                language={
                  fullScreenEditor === "code"
                    ? formik.values.type === "JS" ? "javascript" : "plaintext"
                    : "json"
                }
                theme={isDark ? "vs-dark" : "light"}
                value={fullScreenEditor === "code" ? formik.values.code : formik.values.arguments}
                onChange={(value) =>
                  formik.setFieldValue(
                    fullScreenEditor === "code" ? "code" : "arguments",
                    value || ""
                  )
                }
                options={{
                  minimap: { enabled: true },
                  fontSize: 14,
                  scrollBeyondLastLine: false,
                  padding: { top: 16, bottom: 16 },
                  formatOnPaste: true,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ToolForm;
