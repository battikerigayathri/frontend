"use client";
import {
  ChevronLeft,
  User,
  Users,
  Shield,
  Lock,
  ExternalLink,
  Download,
  Mail,
  Info,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import MarketplaceMarkdownRenderer from "@/components/market-place-mdxRender";

const StatusButton = ({
  status,
  onAction,
}: {
  status:
    | "available"
    | "requested"
    | "PENDING"
    | "APPROVED"
    | "loading"
    | "REJECTED";
  onAction: () => void;
}) => {
  console.log(status, "status in button");
  const getButtonProps = () => {
    switch (status) {
      case "loading":
        return {
          text: "Loading...",
          className: "bg-gray-100 text-gray-800 border-gray-200 cursor-default",
          icon: <div className="mr-1.5 h-2 w-2 rounded-full bg-gray-500"></div>,
        };
      case "APPROVED":
        return {
          text: "Approved",
          className:
            "bg-green-100 text-green-800 border-green-200 cursor-default",
          icon: (
            <div className="mr-1.5 h-2 w-2 rounded-full bg-green-500"></div>
          ),
          isButton: false,
        };
      case "PENDING":
        return {
          text: "Requested",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default",
          isButton: false,
        };
      case "requested":
        return {
          text: "Pending",
          className:
            "bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default",
          isButton: false,
        };
      case "available":
      case "REJECTED":
      default:
        return {
          text: "Request",
          className:
            "inline-flex transform items-center cursor-pointer rounded-lg bg-primary-medium  text-lg text-white transition-all duration-200 hover:scale-105 hover:bg-primary hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff]/50 focus:outline-none",
          // icon: <Download className="w-5 h-5 mr-1.5" />,
          isButton: true,
        };
    }
  };

  const { text, className, icon, isButton } = getButtonProps();

  const commonClasses =
    "inline-flex items-center justify-center px-4 py-2.5 rounded-full font-semibold text-base";

  if (isButton) {
    return (
      <button onClick={onAction} className={`${commonClasses} ${className}`}>
        {icon}
        {text}
      </button>
    );
  } else {
    return (
      <span className={`${commonClasses} ${className}`}>
        {icon}
        {text}
      </span>
    );
  }
};

const TypeBadge = ({ type }: { type: "Public" | "Restricted" | "Limited" }) => {
  const getTypeStyles = () => {
    switch (type) {
      case "Public":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Restricted":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "Limited":
        return "bg-purple-100 text-purple-800 border-purple-200";
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case "Public":
        return <User className="mr-1 h-4 w-4" />;
      case "Restricted":
        return <Shield className="mr-1 h-4 w-4" />;
      case "Limited":
        return <Lock className="mr-1 h-4 w-4" />;
    }
  };

  return (
    <div
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ${getTypeStyles()}`}
    >
      {getTypeIcon()}
      {type}
    </div>
  );
};

const AdminInfo = ({ admins }: { admins: any[] }) => {
  if (admins.length > 1) {
    return (
      <div className="flex items-center text-sm text-gray-600">
        <Users className="mr-1 h-4 w-4 text-gray-500" />
        <span className="font-medium">{admins.length} Admins</span>
      </div>
    );
  }
  return (
    <div className="flex items-center text-sm text-gray-600">
      <User className="mr-1 h-4 w-4 text-gray-500" />
      <span className="font-medium">
        {" "}
        {admins?.length > 0 && admins[0]?.name}
      </span>
    </div>
  );
};

export default function AgentDetailsContent({
  id,
  agent = null,
  isLoading = false,
  onAccessRequest,
}: {
  id: string;
  agent: any;
  isLoading: boolean;
  onAccessRequest: (slug: string) => Promise<any>;
}) {
  const router = useRouter();
  const [localAgent, setLocalAgent] = useState<any>(null);
  const [Reqloading, setReqLoading] = useState<string | null>(null);

  const pathname = usePathname();

const isAssistantStore = pathname.includes("chatassistant-store");

  useEffect(() => {
    setLocalAgent(agent);
  }, [agent]);

  const handleStatusAction = async (accessSlug: any) => {
    console.log(`Action triggered for access slug: ${accessSlug}`);

    try {
      setReqLoading(accessSlug);

      const response = await onAccessRequest(accessSlug);

      if (response?.error) {
        setReqLoading(null);
        throw new Error(response.error.message);
      }

      console.log(response, "request marketplace agents");

      setLocalAgent((prevAgent: any) => {
        // Check if prevAgent exists and has the access property
        if (!prevAgent || !prevAgent.access) {
          return prevAgent;
        }

        return {
          ...prevAgent,
          access: {
            ...prevAgent.access,
            value: "PENDING",
          },
        };
      });
      setReqLoading(null);

      return response;
    } catch (error: any) {
      console.log(error, "error");
      setReqLoading(null);
    }
  };

  if (isLoading) {
    return (
      <Loader fullScreen={true} size="md" variant="wave" text="Loading..." />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans antialiased dark:bg-[#212121]">
      <div className="bg-opacity-90 sticky top-0 z-20 flex items-center border-b border-gray-200 dark:border-[#313131] bg-white dark:bg-[#212121] px-6 py-4 backdrop-blur-sm md:px-8">
        <button
          onClick={() => router.back()}
          className="flex cursor-pointer items-center text-gray-600 dark:text-white transition-colors duration-200 hover:text-gray-800 "
        >
          <ChevronLeft className="mr-1 h-6 w-6" />
          <span className="text-lg font-medium">Back</span>
        </button>
      </div>
      <div className="mx-auto max-w-4xl px-6 py-8 md:px-8">
        <div className="mb-8 flex flex-col items-center gap-6 border-b border-gray-200 pb-8 md:flex-row md:items-start">
          <div className="h-28 w-28 flex-shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg md:h-36 md:w-36">
            <img
              src={
                localAgent?.icon ||
                "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"
              }
              alt={`${localAgent?.name} icon`}
              className="h-full w-full object-cover"
              //   onError={(e) => {
              //     const target = e.target as HTMLImageElement;
              //     target.style.display = 'none';
              //     target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-gray-400 text-sm">No Image</div>`;
              //   }}
            />
          </div>
          <div className="mt-4 flex-1 text-center md:mt-0 md:text-left">
            <h1 className="text-3xl leading-tight font-extrabold text-gray-900 dark:text-white md:text-4xl">
              {localAgent?.name}
            </h1>
            <p className="mt-1 text-lg text-gray-600 dark:text-white">
              Version {localAgent?.version} ·{" "}
              <TypeBadge
                type={localAgent?.is_public ? "Public" : "Restricted"}
              />{" "}
            </p>
            <div className="mt-4 flex items-center justify-center gap-4 md:justify-start">
              <StatusButton
                status={
                  localAgent?.is_public
                    ? "APPROVED"
                    : Reqloading && Reqloading === localAgent?.access?.slug
                      ? "loading"
                      : (localAgent?.access?.value ?? "available")
                }
                onAction={() => handleStatusAction(localAgent?.access?.slug)}
              />
              {/* <a
                href={localAgent?.confluenceLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2.5 rounded-full font-semibold text-base text-blue-600 hover:text-blue-800 transition-colors duration-200 cursor-pointer"
              >
                Learn More
                <ExternalLink className="w-4 h-4 ml-1" />
              </a> */}
            </div>
            {/* <div className="flex items-center justify-center md:justify-start gap-2 text-gray-500 mt-4 text-sm">
                <Users className="w-4 h-4" />
                <span>Managed by: {localAgent?.admins?.length > 1 ? localAgent.admins.map(admin => admin.name).join(', ') : localAgent?.admins?.[0]?.name}</span>
            </div> */}
          </div>
        </div>
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">
            About This {isAssistantStore ? "Assistant" : "Agent"}
          </h2>
          {/* <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{localAgent?.description}</p> */}
          <MarketplaceMarkdownRenderer content={localAgent?.description} />
        </div>
        {/* {localAgent?.skills && localAgent?.skills.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Tools Used</h2>
            <ul className="flex flex-wrap gap-3">
              {localAgent?.skills.map((skill, index) => (
                <li key={index} className="px-4 py-1.5 rounded-full bg-gray-200 text-gray-700 text-sm font-medium">
                  {skill?.name}
                </li>
              ))}
            </ul>
          </div>
        )} */}
        {/* <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">What's New</h2>
            <a href="#" className="text-sm font-medium text-blue-600 hover:underline">
              Version History
            </a>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            {localAgent?.changelog?.length > 0 ? (
              <div className="space-y-4">
              <p className="text-gray-700 font-medium">
                {localAgent?.changelog[0]?.changes}
              </p>
              <p className="text-sm text-gray-500">
                Version {localAgent?.changelog[0]?.version}
              </p>
              </div>
            ) : (
              <p className="text-gray-500">No new updates available.</p>
            )}
          </div>
        </div> */}
        {localAgent?.admins?.length > 0 && (
          <div className="mb-8">
            <h2 className="group relative mb-4 flex w-max items-center gap-2 text-2xl font-bold text-gray-900">
              <span>Approvers</span>
              <Info className="h-4 w-4 cursor-pointer text-gray-400" />

              {/* Tooltip on hover */}
              <div className="absolute top-full left-1/2 z-10 mt-2 hidden w-max max-w-[200px] -translate-x-1/2 transform rounded-md bg-gray-800 p-2 text-xs text-white opacity-0 shadow-lg transition-opacity duration-300 group-hover:block group-hover:opacity-100">
                If you have any queries, please contact the approvers for
                assistance.
              </div>
            </h2>

            {/* Conditional grid container based on admin count */}
            <div
              className={`grid ${localAgent?.admins?.length > 1 ? "gap-4 md:grid-cols-2" : "grid-cols-1"}`}
            >
              {localAgent?.admins?.map((admin: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-xl border border-gray-200 p-2"
                >
                  <User className="h-5 w-5" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-lg font-semibold text-gray-900">
                      <span>{admin.name}</span>
                    </p>
                    <p className="flex items-center gap-1 text-sm text-gray-600">
                      <span>{admin.email}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
