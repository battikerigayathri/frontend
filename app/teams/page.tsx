"use client";

import React, { useEffect, useState } from "react";
import { app } from "@microsoft/teams-js";
import { teamsServerSideAction } from "@/utils/teams-serverAction";
import ChatInterface from "@/components/ChatInterface";
import { FaShield } from "react-icons/fa6";
import Loader from "@/components/Loader";

export default function HubState() {
  const [hubName, setHubName] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [roles, setRoles] = useState<any>([]);
  const [userName, setUserName] = useState<string | null>(null);
  const [userContext, setUserContext] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await app.initialize();
        const context: any = await app.getContext();

        const hostName = JSON.stringify(context, null, 2);

        if (context) {
          // console.log("context", context,context?.user?.userPrincipalName);
          setHubName(context?.user?.userPrincipalName);
          setUserContext(context);
        }

        app.notifySuccess();
      } catch (err: any) {
        setIsLoading(false);
        app.notifyFailure({
          reason: app.FailedReason.Other,
          message: err.message || "Unknown error",
        });
      } finally {
      }
    };

    init();
  }, []);
  useEffect(() => {
    if (hubName) {
      (async () => {
        const response = await teamsServerSideAction(
          hubName,
          userContext?.user?.tenant?.id,
        );
        // console.log(response, "response from server action");

        // console.log(response, "response")
        if (response?.getUser?.id) {
          setUserId(response.getUser.id);
          localStorage.setItem("userId", response.getUser.id);
          setUserName(
            `${response.getUser.firstName} ${response.getUser.lastName}`,
          );
        }
        if (response?.getUser?.roleAttribute.length > 0) {
          setRoles(
            response?.getUser?.roleAttribute
              ?.filter((role: any) => role?.value?.value === "APPROVED")
              ?.map((role: any) => role?.roleAttributeConfigId?.slug),
          );
        }
        setIsLoading(false);
      })();
    }
  }, [hubName]);
  return (
    <div id="hubState">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-[#0B0B14]">
          <img
            src="/assets/VGen Logo.gif"
            alt="VGen AI Logo Animation"
            className="w-32 h-32 object-contain mb-6"
          />

          <p className="text-lg text-gray-700 dark:text-white font-medium text-center px-4">
            VGen AI — intelligent care, redefined.
          </p>
        </div>
      ) : userId ? (
        <ChatInterface
          userId={userId || undefined}
          teamRoles={roles}
          name={userName as string}
          isTeamsInterface={true}
        />
      )
        : (
          <div className="flex min-h-screen items-center justify-center p-6 text-center">
            <div className="flex flex-col items-center space-y-4">
              <div className="rounded-full bg-red-100 p-3">
                <FaShield className="h-8 w-8 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">
                Access Restricted
              </h2>
              <p className="text-gray-600">
                You don’t have permission to access this App. Please{" "}
                <a
                  target="_blank"
                  href="https://outlook.office.com/mail/deeplink/compose?to=info@vithiit.com&subject=Request%20for%20access%20to%20VGEN%20AI%20Teams%20bot&body=Reason%20for%20request%3A%0ATeam%3A%0A"
                  className="font-medium text-indigo-600 hover:underline"
                >
                  click here
                </a>{" "}
                for further assistance.
              </p>
            </div>
          </div>
        )}
    </div>
  )
};

