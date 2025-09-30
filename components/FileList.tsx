import React, { useState } from "react";
import { Text } from "./atoms/text";
import { css } from "@emotion/css";
import { serverFetch } from "../utils/action";
import toast from "react-hot-toast";

const FileList = ({
  selectedDocument,
  setSelectedDocument,
  setAgentTrained,
}: {
  selectedDocument: string;
  setSelectedDocument: any;
  setAgentTrained: any;
}) => {
  const [loading, setLoading] = useState(false);
  const dropdownStyles = css`
    position: relative;
    width: 280px;
    height: auto;
    display: flex;
    flex-direction: column;
    padding: 12px;
    gap: 10px;
    justify-content: center;
    align-items: center;
    background-color: #f9f9f9;
    color: black;
    border-radius: 10px;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  `;

  const headingStyles = css`
    font-size: 16px;
    font-weight: 600;
    color: #333;
    text-align: center;
    margin-bottom: 6px;
  `;

  const selectStyles = css`
    padding: 10px;
    border: 1px solid gray;
    border-radius: 4px;
    width: 100%;
    cursor: pointer;
    font-size: 14px;
    color: #333;
  `;

  const buttonStyles = css`
    padding: 10px;
    border: none;
    border-radius: 100px;
    width: 100%;
    cursor: pointer;
    font-size: 14px;
    color: #fff;
    background-color: #0d0a15;
    transition: all 0.3s;
    &:hover {
      background-color: #555;
    }
  `;

  const documents1 = [
    { name: "A5234048 - pdf", value: "A5234048" },
    { name: "A5221798 - pdf", value: "A5221798" },
    // { name: "A5269862 - pptx", value: "A5269862" },
    { name: "A5233852 - pdf", value: "A5233852" },
    { name: "A5236163 - pdf", value: "A5236163" },
    { name: "A5545310 - pdf", value: "A5545310" },
    { name: "A5252982 - pdf", value: "A5252982" },
    { name: "A5509226 - pdf", value: "A5509226" },
    { name: "A5233852 - pdf", value: "A5233852" },
    { name: "A5579289 - pdf", value: "A5579289" },
  ];

  const documents = [
    { name: "Quality Manual (Rev 22.0)", value: "A5234048" },
    { name: "ResMed Global Quality Manual (GQM)", value: "A5221798" },
    // { name: "A5269862 - pptx", value: "A5269862" },
    { name: "ResMed AQM5 Policy", value: "A5233852" },
    { name: "Supplier Part Submission Warrant (SPSW)", value: "A5236163" },
    { name: "ResMed CSP L2 Supplier Guide", value: "A5545310" },
    { name: "ResMed Supplier Business Review Guide", value: "A5252982" },
    { name: "ResMed Schweiz GmbH Qualitätshandbuch (CHQM)", value: "A5509226" },
    { name: "ResMed Facility Policy (AQM5)", value: "A5233852" },
    { name: "BR1QM: Quality Manual", value: "A5579289" },
  ];

  const trainChatBotWithDocument = async () => {
    if (!selectedDocument) {
      toast.error("Select any of the document!!");
      return;
    }
    try {
      setLoading(true);
      const data = await serverFetch(
        `xms/upload/document`,
        {
          documentId: selectedDocument,
        },
        {
          cache: "no-store",
        },
      );
      if (data.error) {
        throw new Error(data.error.message);
      }
      setAgentTrained(true);
      toast.success(data.message);
    } catch (error: any) {
      toast.error(error?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={dropdownStyles}>
      <Text className={headingStyles}>Train the Agent</Text>
      <select
        name="documents"
        id="documents"
        value={selectedDocument}
        className={selectStyles}
        onChange={(e) => setSelectedDocument(e.target.value)}
      >
        <option value="" selected disabled>
          Select Document
        </option>
        {documents.map((item, index) => (
          <option key={index} value={item.value}>
            {item.name}
          </option>
        ))}
      </select>
      <Text
        size="small"
        style={{
          textAlign: "center",
          fontSize: "12px",
          color: "gray",
          fontWeight: "500",
          letterSpacing: "0.5px",
        }}
      >
        Select a document to train the agent and get answers related to it.
      </Text>
      <button
        className={buttonStyles}
        onClick={trainChatBotWithDocument}
        disabled={loading}
      >
        {loading ? "Agent is Learning..." : "Train Agent"}
      </button>
    </div>
  );
};

export default FileList;
