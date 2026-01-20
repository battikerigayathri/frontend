"use client";
import React, { useEffect, useRef } from "react";
import * as AdaptiveCards from "adaptivecards";

const AdaptiveCardRenderer = ({
  config,
  setIsAdaptiveCard,
  handleSend,
  setInputValue,
  messageId,
  setShowAdaptiveCard,
}: {
  config: any;
  setIsAdaptiveCard: React.Dispatch<React.SetStateAction<boolean>>;
  handleSend: (messageContent?: string, isHITAL?: boolean) => void;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
  messageId?: string;
  setShowAdaptiveCard?: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!config) return;

    // ✅ Create adaptive card only once
    const adaptiveCard = new AdaptiveCards.AdaptiveCard();

    adaptiveCard.hostConfig = new AdaptiveCards.HostConfig({
      fontFamily: "VastagoGroteskMedium, sans-serif",
      spacing: {
        small: 8,
        default: 12,
        medium: 16,
        large: 20,
        extraLarge: 24,
        padding: 12,
      },
      inputs: {
        text: {
          errorMessage: {
            color: "Attention",
            size: "Default",
            isSubtle: false,
          },
        },
      },
      actions: {
        actionsOrientation: "Horizontal",
        actionAlignment: "Center",
      },
    });

    adaptiveCard.parse(config);

    adaptiveCard.onExecuteAction = async (action) => {
      setIsAdaptiveCard(false);
      if (action instanceof AdaptiveCards.SubmitAction) {
        const { ...restData } = action.data;

        try {
          const formattedData = `This is my data, please process further \n ${Object.keys(
            restData,
          )
            .map((key) => key + ": " + restData[key as keyof typeof restData])
            .join("\n ")}`;

          setInputValue(formattedData);

          // Hide the adaptive card for this message
          console.log(messageId, setShowAdaptiveCard, "messageId,setShowAdaptiveCard")
          if (messageId && setShowAdaptiveCard) {
            setShowAdaptiveCard(prev => ({
              ...prev,
              [messageId]: false
            }));
          }

          handleSend(formattedData, true);
          // alert("Submitted successfully!");
        } catch (err) {
          console.error("API Error:", err);
          alert("Submission failed!");
        }
      }
    };

    if (containerRef.current) {
      // ✅ Render only once
      const renderedElement = adaptiveCard.render();

      if (renderedElement) {
        // ✅ Inject CSS
        const style = document.createElement("style");
        style.innerHTML = `
          .ac-input {
            width: 100% !important;
            min-height: 45px !important;
            border: 1px solid #ccc !important;
            border-radius: 8px !important;
            padding: 10px !important;
            font-size: 14px !important;
            box-sizing: border-box;
          }

          .ac-input:focus {
            border-color: #0078d4 !important;
            outline: none !important;
          }

          .ac-actionSet button {
            padding: 10px 16px;
            min-height: 42px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            transition: all 0.2s ease-in-out;
          }

          .ac-actionSet button.ac-pushButton {
            background-color: #7a58ff;
            border: 1px solid #ccc;
            color: white;
          }
          .ac-actionSet button.ac-pushButton:hover {
            background-color: #BCABFF;
          }

          .ac-actionSet button.ac-pushButton.style-positive {
            background-color: #7A58FF !important;
            border: none;
            color: #fff;
          }
          .ac-actionSet button.ac-pushButton.style-positive:hover {
            background-color: #5d3ccc !important;
          }

          .ac-actionSet button.ac-pushButton.style-destructive {
            background-color: #d83b01 !important;
            border: none;
            color: #fff;
          }
          .ac-actionSet button.ac-pushButton.style-destructive:hover {
            background-color: #a82d00 !important;
          }
        `;
        renderedElement.appendChild(style);

        containerRef.current.innerHTML = "";
        containerRef.current.appendChild(renderedElement);
      }
    }
  }, []); // 👈 run once only, no [config] dependency

  return <div ref={containerRef} />;
};

export default AdaptiveCardRenderer;