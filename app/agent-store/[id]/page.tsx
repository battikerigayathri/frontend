"use client";
import { ChevronLeft, User, Users, Shield, Lock, ExternalLink, Download, Mail, Info } from 'lucide-react';
import { MARKET_PLACE_TEMP_DATA, mockAgents } from '@/utils/constant';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getCookie } from 'cookies-next';
import { serverFetch } from '@/utils/action';
import Loader from '@/components/Loader';
import MarketplaceMarkdownRenderer from '@/components/market-place-mdxRender';

// Assuming mockAgents is a placeholder for your data source


const StatusButton = ({ status, onAction }: {
  status: 'available' | 'requested' | 'PENDING' | 'APPROVED' | 'loading' | "REJECTED";
  onAction: () => void;
}) => {
  console.log(status, "status in button");
  const getButtonProps = () => {
    switch (status) {
      case 'loading':
        return {
          text: 'Loading...',
          className: 'bg-gray-100 text-gray-800 border-gray-200 cursor-default',
          icon: <div className="w-2 h-2 bg-gray-500 rounded-full mr-1.5"></div>,
        };
      case 'APPROVED':
        return {
          text: 'Approved',
          className: 'bg-green-100 text-green-800 border-green-200 cursor-default',
          icon: <div className="w-2 h-2 bg-green-500 rounded-full mr-1.5"></div>,
          isButton: false,
        };
      case 'PENDING':
        return {
          text: 'Requested',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default',
          isButton: false,
        };
      case 'requested':
        return {
          text: 'Pending',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200 cursor-default',
          isButton: false,
        };
      case 'available':
      case 'REJECTED':
      default:
        return {
          text: 'Request',
          className: "inline-flex transform items-center cursor-pointer rounded-lg bg-primary-medium  text-lg text-white transition-all duration-200 hover:scale-105 hover:bg-primary hover:shadow-lg hover:shadow-primary-medium/25 focus:ring-4 focus:ring-[#bab9ff]/50 focus:outline-none",
          // icon: <Download className="w-5 h-5 mr-1.5" />,
          isButton: true,
        };
    }
  };

  const { text, className, icon, isButton } = getButtonProps();

  const commonClasses = 'inline-flex items-center justify-center px-4 py-2.5 rounded-full font-semibold text-base';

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

const TypeBadge = ({ type }: { type: 'Public' | 'Restricted' | 'Limited' }) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'Public':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Restricted':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Limited':
        return 'bg-purple-100 text-purple-800 border-purple-200';
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case 'Public':
        return <User className="w-4 h-4 mr-1" />;
      case 'Restricted':
        return <Shield className="w-4 h-4 mr-1" />;
      case 'Limited':
        return <Lock className="w-4 h-4 mr-1" />;
    }
  };

  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getTypeStyles()}`}>
      {getTypeIcon()}
      {type}
    </div>
  );
};

const AdminInfo = ({ admins }: { admins: any[] }) => {
  if (admins.length > 1) {
    return (
      <div className="flex items-center text-sm text-gray-600">
        <Users className="w-4 h-4 mr-1 text-gray-500" />
        <span className="font-medium">{admins.length} Admins</span>
      </div>
    );
  }
  return (
    <div className="flex items-center text-sm text-gray-600">
      <User className="w-4 h-4 mr-1 text-gray-500" />
      <span className="font-medium">      {admins?.length > 0 && admins[0]?.name}
      </span>
    </div>
  );
};

// This is the main component for the agent details page
export default function AgentDetailsPage({ params }: { params: { id: string } }) {
  // const {id} = params;
  // console.log(id, "id from params");
  const router = useRouter();
  const [agent, setAgent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [Reqloading, setReqLoading] = useState<string | null>(null);

  useEffect(() => {
    console.log("fetching single agent details");
    (async () => {
      try {
        setLoading(true);
        const userId = await getCookie("userId");
        const teamsUserId = localStorage.getItem("userId");
        const response = await serverFetch(
          `/get-agent-details/${params?.id}/${userId && userId != "undefined" ? userId : teamsUserId}`,
          {
          },
          {
            cache: "no-store",
          },
          "GET"
        );
        if (response.error) {
          setLoading(false);
          throw new Error(response.error.message);
        }
        setAgent(response?.data?.agents[0][0] || null);
        console.log(response, "single marketplace agents");
        setLoading(false);

        // setAgents(response?.data?.agents[0] || []);
        return response;
      } catch (error: any) {
        console.log(error, "error");
        setLoading(false);

        throw new Error(error.message);
      }
    })();

  }, []);
  useEffect(() => {
    console.log(agent, "agent details");
  }, [agent])

  const handleStatusAction = async (accessSlug: any) => {
    console.log(`Action triggered for access slug: ${accessSlug}`);

    try {
      // setLoading(true);
      setReqLoading(accessSlug);
      const userId = await getCookie("userId");
      const teamsUserId = localStorage.getItem("userId");
      const response = await serverFetch(
        `/create-agent-access-request`,
        {
          "slug": accessSlug,
          "user": userId && userId != "undefined" ? userId : teamsUserId
        },
        {
          cache: "no-store",
        },

      );
      if (response.error) {
        // setLoading(false);
        setReqLoading(null);

        throw new Error(response.error.message);
      }
      console.log(response, "request marketplace agents");
      // setLoading(false);


      setAgent(prevAgent => {
        // Check if prevAgent exists and has the access property
        if (!prevAgent || !prevAgent.access) {
          return prevAgent;
        }

        return {
          ...prevAgent,
          access: {
            ...prevAgent.access,
            value: "PENDING"
          }
        };
      }); setReqLoading(null);

      return response;
    } catch (error: any) {
      console.log(error, "error");
      // setLoading(false);
      setReqLoading(null);


      // throw new Error(error.message);
    }

  };

  if (loading) {
    return <Loader
      fullScreen={true}
      size="md"
      variant="wave"
      text="Loading..."
    />
  }


  return (
    <div className="bg-gray-50 min-h-screen font-sans antialiased">
      <div className="sticky top-0 z-20 bg-white bg-opacity-90 backdrop-blur-sm border-b border-gray-200 py-4 px-6 md:px-8 flex items-center">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-200 cursor-pointer">
          <ChevronLeft className="w-6 h-6 mr-1" />
          <span className="text-lg font-medium">Back</span>
        </button>
      </div>
      <div className="max-w-4xl mx-auto py-8 px-6 md:px-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 pb-8 border-b border-gray-200 mb-8">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-200 shadow-lg bg-white">
            <img
              src={agent?.icon || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd6L5ti-6wtAjjm5RUzhM1uH2-bRY7LFLTTQ&s"}
              alt={`${agent?.name} icon`}
              className="w-full h-full object-cover"
            //   onError={(e) => {
            //     const target = e.target as HTMLImageElement;
            //     target.style.display = 'none';
            //     target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-gray-400 text-sm">No Image</div>`;
            //   }}
            />
          </div>
          <div className="flex-1 text-center md:text-left mt-4 md:mt-0">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">{agent?.name}</h1>
            <p className="text-lg text-gray-600 mt-1">Version {agent?.version} · <TypeBadge type={agent?.is_public ? "Public" : "Restricted"} /> </p>
            <div className="flex items-center justify-center md:justify-start gap-4 mt-4">
              <StatusButton
                status={agent?.is_public ? 'APPROVED' : (Reqloading && Reqloading === agent?.access?.slug ? 'loading' : agent?.access?.value ?? 'available')}
                onAction={() => handleStatusAction(agent?.access?.slug)}
              />
              {/* <a
                href={agent?.confluenceLink}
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
                <span>Managed by: {agent?.admins?.length > 1 ? agent.admins.map(admin => admin.name).join(', ') : agent?.admins?.[0]?.name}</span>
            </div> */}
          </div>
        </div>
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Agent</h2>
          {/* <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{agent?.description}</p> */}
          <MarketplaceMarkdownRenderer content={agent?.description} />
        </div>
        {/* {agent?.skills && agent?.skills.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Tools Used</h2>
            <ul className="flex flex-wrap gap-3">
              {agent?.skills.map((skill, index) => (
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
            {agent?.changelog?.length > 0 ? (
              <div className="space-y-4">
                <p className="text-gray-700 font-medium">
                  {agent?.changelog[0]?.changes}
                </p>
                <p className="text-sm text-gray-500">
                  Version {agent?.changelog[0]?.version}
                </p>
              </div>
            ) : (
              <p className="text-gray-500">No new updates available.</p>
            )}
          </div>
        </div> */}
        {agent?.admins?.length > 0 &&
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2 group relative w-max">
              <span>Approvers</span>
              <Info className="w-4 h-4 text-gray-400 cursor-pointer" />

              {/* Tooltip on hover */}
              <div className="absolute hidden group-hover:block top-full left-1/2 transform -translate-x-1/2 mt-2 z-10 w-max max-w-[200px] rounded-md bg-gray-800 p-2 text-xs text-white shadow-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                If you have any queries, please contact the approvers for assistance.
              </div>
            </h2>

            {/* Conditional grid container based on admin count */}
            <div className={`grid ${agent?.admins?.length > 1 ? 'md:grid-cols-2 gap-4' : 'grid-cols-1'}`}>
              {agent?.admins?.map((admin: any, index: number) => (
                <div key={index} className="flex items-center gap-4 p-2 rounded-xl border border-gray-200 ">
                  <User className="w-5 h-5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-lg text-gray-900 flex items-center gap-1">
                      <span>{admin.name}</span>
                    </p>
                    <p className="text-sm flex items-center gap-1 text-gray-600">
                      <span>{admin.email}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>}
      </div>
    </div>
    // <div>dd</div>
  );
}