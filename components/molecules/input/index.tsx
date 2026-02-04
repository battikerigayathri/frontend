"use client";
import React, { useRef, useState, useEffect } from "react";
import styled from "@emotion/styled";
import Image from "next/image";
import { IoIosArrowDown } from "react-icons/io";
import { gsap } from "gsap";
import ReactMarkdown from "react-markdown";
import Paper from "@/components/atoms/paper";
import Box from "@/components/atoms/box";
import { Text } from "@/components/atoms/text";
import puppyImg from "../../../public/assets/resmed-logo.png";
import resmedWithNoText from "../../../public/assets/resmed-logo1.png";
import chatIcon from "../../../public/assets/ai-chat-icon.png";
import Arrow from "../../../public/assets/arrow.png";
import theme from "../../../theme";
import { css } from "@emotion/css";
import toast, { Toaster } from "react-hot-toast";
import FileList from "../../FileList";
import { TfiReload } from "react-icons/tfi";
import remarkGfm from "remark-gfm";
const breakpoints = {
  sm: "480px",
  md: "768px",
  lg: "1024px",
  llg: "1180px",
  xl: "1280px",
};

const containerBox = css`
  height: 34vh;

  @media (max-width: ${breakpoints.xl}) {
    height: 68%;
  }
  @media (max-width: ${breakpoints.llg}) {
    height: 73%;
  }
  @media (max-width: ${breakpoints.lg}) {
    height: 56%;
  }

  @media (min-width: 820px) and (max-width: 1180px) {
    height: 45vh;
  }

  @media (max-width: ${breakpoints.md}) {
    height: 65%;
  }

  @media (max-width: ${breakpoints.sm}) {
    height: 45vh;
  }
`;

const Container = css`
  bottom: 20px;
  right: 20px;
  @media (max-width: 768px) {
    right: 0px;
    padding: 5px;
  }
`;

const PaperContainer = css`
  height: 80vh;
  width: 402px;
  @media (max-width: 1280px) {
    height: 80vh;
  }

  @media (max-width: 1024px) {
    height: 80vh;
  }
  @media (min-width: 1024px) and (max-width: 1366px) {
    height: 80vh;
  }
  @media (min-width: 414px) and (max-width: 896px) {
    height: 60vh;
  }
  @media (min-width: 356px) and (max-width: 667px) {
    height: 80vh;
    width: 90vw;
    margin: 0px 10px;
  }
`;

const ChatInputContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
`;

const ChatTextarea = styled.textarea`
  flex-grow: 1; /* Allow textarea to grow */
  border: none;
  position: relative;
  width: 95%;
  margin: 0px auto;
  outline: none;
  background: transparent;
  resize: none;
  background-color: #f6f6f6;
  border: 1px solid #dcdcdc;
  border-radius: 20px;
  box-sizing: border-box;
  min-height: 40px;
  padding: 10px 20px;
  padding-right: 28px;
  margin-top: 4px;
  margin-left: 10px;
  font-size: 16px;
  font-family: inherit;
  color: #333;
  height: 20px;
  max-height: 200px;
  overflow-y: auto;
  scrollbar-width: none;
  white-space: pre-wrap;
  word-wrap: break-word;
  &::-webkit-scrollbar {
    display: none;
  }
  &::placeholder {
    color: #999;
    font-size: 14px;
  }
`;

const SendButton = styled.button`
  background: none;
  border: none;
  position: absolute;
  right: 0;
  top: 25%;
  cursor: pointer;
  z-index: 100;
  margin-right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  transition: background 0.3s;
  &:hover {
    background: rgba(0, 0, 0, 0.05);
    border-radius: 50%;
  }
  &:disabled {
    cursor: not-allowed;
  }
`;

function Puppy({
  messages,
  onSendMessage,
  windowName,
}: {
  messages: any[];
  onSendMessage: (message: string, documentId?: string) => Promise<any>;
  windowName: string;
}) {
  const [isPaperOpen, setIsPaperOpen] = useState(false);
  const [messageList, setMessageList] = useState(messages);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState("");

  const paperRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [agentTrained, setAgentTrained] = useState(false);

  const togglePaper = () => {
    if (isPaperOpen && paperRef.current) {
      gsap.to(paperRef.current, {
        scale: 0.5,
        opacity: 0,
        duration: 0.3,
        transformOrigin: "bottom right",
        ease: "power1.in",
        onComplete: () => setIsPaperOpen(false), // Close the paper after animation
      });
    } else {
      setIsPaperOpen(true);
    }
  };
  useEffect(() => {
    if (isPaperOpen && paperRef.current) {
      gsap.fromTo(
        paperRef.current,
        { scale: 0.5, opacity: 0, transformOrigin: "bottom right" },
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: "elastic.out(1, 0.6)",
          clearProps: "filter",
        },
      );
    }
  }, [isPaperOpen]);

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        80,
      )}px`;
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(event.target.value);
    if (textareaRef.current && event?.target?.value == "") {
      textareaRef.current.style.height = "20px";
    } else {
      adjustTextareaHeight();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };
  const markdown = `
# Welcome to the Chatbot! 🤖

This chatbot can help you with:

- 🔐 **Authentication**
- 🎫 **Authorization**
- 👤 **User Roles**
- 🛡️ **Security Policies**

## Example

You can login with your email and password:

\`\`\`js
await login({ email: "user@example.com", password: "123456" })
\`\`\`
`;
  const handleSendMessage = async () => {
    try {
      setLoading(true);
      if (inputValue.trim() !== "") {
        const newMessage = {
          text: inputValue,
          type: "user",
        };

        setMessageList((prevMessages) => [...prevMessages, newMessage]);
        setInputValue("");

        if (textareaRef.current) {
          textareaRef.current.style.height = "20px";
        }

        setTimeout(() => {
          if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
          }

          const lastMessageElement = messagesEndRef.current
            ?.previousSibling as HTMLElement;
          if (lastMessageElement) {
            gsap.fromTo(
              lastMessageElement,
              {
                scale: 0.5,
                opacity: 0,
                transformOrigin: "bottom right",
              },
              {
                scale: 1,
                opacity: 1,
                duration: 0.5,
                ease: "elastic.out(1, 0.6)",
              },
            );
          }
        }, 100);
        setMessageList((prevMessages) => [
          ...prevMessages,
          { text: "Thinking....", type: "agent" },
        ]);
        const response = await onSendMessage(inputValue, selectedDocument);
        setMessageList([
          ...messageList,
          newMessage,
          { text: response.data?.agentResponse, type: "agent" },
        ]);
      }
    } catch (error: any) {
      toast.error(error?.message);
    } finally {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messageList, messageList?.length]);

  useEffect(() => {
    if (agentTrained) {
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [agentTrained]);


  const [paperWidth, setPaperWidth] = useState(500); // initial width

  const startResize = (e) => {
    const startX = e.clientX;
    const startWidth = paperRef.current.offsetWidth;

    const doDrag = (event) => {
      // Reverse the direction: left drag increases width, right drag decreases
      const newWidth = startWidth - (event.clientX - startX);

      const screenWidth = window.innerWidth;
      const maxWidth = screenWidth - 50;
      const minWidth = 238;

      setPaperWidth(Math.min(Math.max(newWidth, minWidth), maxWidth));
    };

    const stopDrag = () => {
      window.removeEventListener('mousemove', doDrag);
      window.removeEventListener('mouseup', stopDrag);
    };

    window.addEventListener('mousemove', doDrag);
    window.addEventListener('mouseup', stopDrag);
  };
  const isDark =
    typeof window !== "undefined" &&
    document.documentElement.classList.contains("dark");

  return (
    <Box position="fixed" className={Container}>
      <Toaster
        toastOptions={{
          style: {
            background: isDark ? "linear-gradient(135deg, #000000, #000000)" : "linear-gradient(135deg, #7a58ff, #4800b6)",
            color: "white",
          },
        }}
      />
      {isPaperOpen && (
        <Paper
          ref={paperRef}
          borderRadius={30}
          display="flex"
          flexDirection="column"
          minWidth="238px"
          color={theme.colors.primary[0]}
          backgroundColor={theme.colors.white[0]}
          padding={15}
          position="absolute"
          justifyContent="space-between"
          bottom="60px"
          right="0"
          gap="5px"
          style={{
            transformOrigin: "bottom right",
            width: `${paperWidth}px`,
            transition: 'width 0.1s ease-out',
          }}
          className={PaperContainer}
        >
          {/* {(!selectedDocument || !agentTrained) && (
            <Box
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                left: 0,
                bottom: 0,
                zIndex: 10,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "rgba(0,0,0,0.4)",
                borderRadius: 30,
              }}
            >
              <FileList
                selectedDocument={selectedDocument}
                setSelectedDocument={setSelectedDocument}
                setAgentTrained={setAgentTrained}
              />
            </Box>
          )} */}
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            gap="15px"
            position="relative"
            style={{
              marginBottom: "10px",
            }}
          >
            {/* <TfiReload
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                zIndex: 20,
                cursor: "pointer",
              }}
              onClick={() => {
                setSelectedDocument("");
                setAgentTrained(false);
                setMessageList([messageList[0]]);
              }}
            /> */}
            <Text color={theme.colors.primary[0]} size={50} weight="Xlarge">
              {windowName || "Chatbot"}
            </Text>
            <Image src={puppyImg} alt="Resmed Image" width={120} height={60} />
            {/* <Text color={theme.colors.primary[0]} weight="Xlarge">
              AI Agent answers instantly
            </Text> */}
          </Box>

          <Box
            display="flex"
            flexDirection="column"
            gap="15px"
            pr="14px"
            style={{ scrollbarWidth: "none", overflow: "auto", flex: "auto" }}
            className={containerBox}
          >
            {messageList.map((message, index) => (
              <Box
                key={index}
                display="flex"
                flexDirection={message.type === "user" ? "row-reverse" : "row"}
                gap="15px"
                justifyContent={message.type === "user" ? "end" : "start"}
              >
                {message.type !== "user" && (
                  <Image
                    src={resmedWithNoText}
                    alt="Remsed Image"
                    width={30}
                    height={30}
                    style={{
                      marginTop: 5,
                      marginLeft: 10,
                      objectFit: "contain",
                    }}
                  />
                )}
                <Box
                  backgroundColor={
                    message.type === "user"
                      ? theme.colors.primary[0]
                      : "#F2F2F2"
                  }
                  maxWidth="80%"
                  borderRadius={10}
                  padding={10}
                  position="relative"
                  style={{
                    wordBreak: "break-word",
                    overflowWrap: "break-word",
                    whiteSpace:
                      "pre-wrap" /* Preserve line breaks and spaces */,
                  }}
                >
                  {message.type !== "user" && (
                    <Box
                      position="absolute"
                      backgroundColor="#F2F2F2"
                      left="-14px"
                      top="20px"
                      width="15px"
                      height="15px"
                      style={{
                        clipPath: "polygon(0 50%, 100% 0, 100% 100%)",
                        transform: "translateY(-50%)",
                      }}
                    />
                  )}
                  {/* <Text
                    size="ps"
                    color={
                      message.type === "user"
                        ? "white"
                        : loading && index == messageList.length - 1
                        ? "gray"
                        : "black"
                    }
                    style={{ whiteSpace: "pre-wrap" }}
                  >
                    {message.text}
                  </Text> */}
                  <div
                    style={{
                      maxWidth: "100%",
                      height: "100%",
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                      overflowX: "auto",
                      fontSize: "14px",
                      color:
                        message.type === "user"
                          ? "white"
                          : loading && index == messageList.length - 1
                            ? "gray"
                            : "black",
                    }}
                  >
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]} // ✅ Enables table syntax, strikethrough, task lists, etc.
                      components={{
                        p: ({ node, ...props }) => (
                          <p style={{ fontSize: "14px", lineHeight: "1.6", margin: "8px 0" }} {...props} />
                        ),
                        h1: ({ node, ...props }) => (
                          <h1 style={{ fontSize: "20px", fontWeight: "bold", margin: "16px 0" }} {...props} />
                        ),
                        h2: ({ node, ...props }) => (
                          <h2 style={{ fontSize: "18px", fontWeight: "bold", margin: "14px 0" }} {...props} />
                        ),
                        h3: ({ node, ...props }) => (
                          <h3 style={{ fontSize: "16px", fontWeight: "bold", margin: "12px 0" }} {...props} />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul style={{ paddingLeft: "20px", margin: "8px 0" }} {...props} />
                        ),
                        li: ({ node, ...props }) => (
                          <li style={{ marginBottom: "4px", listStyleType: "disc" }} {...props} />
                        ),
                        a: ({ node, ...props }) => (
                          <a
                            style={{ color: "#1a73e8", textDecoration: "underline" }}
                            target="_blank"
                            rel="noopener noreferrer"
                            {...props}
                          />
                        ),
                        code({ inline, className, children, ...props }) {
                          return !inline ? (
                            <pre
                              style={{
                                background: "#1e1e1e",
                                color: "#d4d4d4",
                                padding: "14px 16px",
                                borderRadius: "8px",
                                overflowX: "auto",
                                fontSize: "14px",
                                fontFamily: "'Fira Code', monospace",
                                lineHeight: "1.5",
                                margin: "12px 0",
                                boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                              }}
                            >
                              <code {...props}>{children}</code>
                            </pre>
                          ) : (
                            <code
                              style={{
                                background: "rgba(27,31,35,0.1)",
                                padding: "2px 6px",
                                borderRadius: "4px",
                                fontFamily: "'Fira Code', monospace",
                                fontSize: "13px",
                              }}
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        },
                        pre: ({ node, ...props }) => (
                          <pre
                            style={{
                              background: "#f6f8fa",
                              padding: "8px",
                              borderRadius: "6px",
                              overflowX: "auto",
                              fontFamily: "monospace",
                              fontSize: "13px",
                            }}
                            {...props}
                          />
                        ),
                        table: ({ node, ...props }) => (
                          <table
                            style={{
                              borderCollapse: "collapse",
                              width: "100%",
                              margin: "12px 0",
                            }}
                            {...props}
                          />
                        ),
                        thead: ({ node, ...props }) => (
                          <thead style={{ background: "#f1f3f4" }} {...props} />
                        ),
                        tbody: ({ node, ...props }) => <tbody {...props} />,
                        tr: ({ node, ...props }) => (
                          <tr
                            style={{
                              borderBottom: "1px solid #ddd",
                            }}
                            {...props}
                          />
                        ),
                        th: ({ node, ...props }) => (
                          <th
                            style={{
                              border: "1px solid #ddd",
                              padding: "8px",
                              textAlign: "left",
                              fontWeight: "bold",
                              background: "#f9f9f9",
                            }}
                            {...props}
                          />
                        ),
                        td: ({ node, ...props }) => (
                          <td
                            style={{
                              border: "1px solid #ddd",
                              padding: "8px",
                              textAlign: "left",
                            }}
                            {...props}
                          />
                        ),
                      }}
                    >
                      {message?.text}
                    </ReactMarkdown>


                  </div>
                </Box>
              </Box>
            ))}
            <div ref={messagesEndRef} />
          </Box>

          <ChatInputContainer>
            <ChatTextarea
              ref={textareaRef}
              placeholder={
                loading ? "Wait for the response...." : "Ask a question..."
              }
              value={inputValue}
              autoFocus={true}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={loading}
            ></ChatTextarea>
            <SendButton onClick={handleSendMessage} disabled={loading}>
              <Image src={Arrow} alt="Send" width={15} height={15} />
            </SendButton>
          </ChatInputContainer>

          <div
            onMouseDown={startResize}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '10px',
              height: '100%',
              cursor: 'ew-resize',
              zIndex: 50,
              background: 'transparent',
            }}
          />
        </Paper>
      )}

      <Box
        onClick={togglePaper}
        style={{
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "5px",
        }}
      >
        {isPaperOpen ? (
          <Box
            backgroundColor={theme.colors.primary[4]}
            borderRadius={100}
            width="42px"
            height="42px"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <IoIosArrowDown size={30} color="white" />
          </Box>
        ) : (
          <Image
            src={chatIcon}
            alt="Puppy"
            width={45}
            height={45}
            style={{
              borderRadius: "50%",
              border: `1px solid ${theme.colors.primary[2]}`,
              padding: 5,
              boxShadow: `0px 0px 10px ${theme.colors.primary[2]}`,
            }}
          />
        )}
      </Box>
    </Box>
  );
}

export default Puppy;
