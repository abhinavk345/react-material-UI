import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import Modal from "@mui/material/Modal";
import Slide from "@mui/material/Slide";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDInput from "components/MDInput";
import MDTypography from "components/MDTypography";

const GOOGLE_API_KEY = "AIzaSyDiUW3llRGzEhJllM1YlGsoiE7rb1MA8iE";
const GOOGLE_CX = "c3b9ea357fcce4405";
const RESULTS_PER_PAGE = 10;
const MAX_RESULTS = 100;

function AskMeModal({ color }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState([]); // array of results
  const [loading, setLoading] = useState(false);
  const [startIndex, setStartIndex] = useState(1);
  const containerRef = useRef();

  const handleClose = () => {
    setOpen(false);
    setQuestion("");
    setAnswers([]);
    setLoading(false);
    setStartIndex(1);
  };

  const fetchResults = async (start = 1) => {
    setLoading(true);
    try {
      const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(
        question
      )}&key=${GOOGLE_API_KEY}&cx=${GOOGLE_CX}&num=${RESULTS_PER_PAGE}&start=${start}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.items && data.items.length > 0) {
        setAnswers((prev) => [...prev, ...data.items]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = () => {
    setAnswers([]);
    setStartIndex(1);
    fetchResults(1);
  };

  // Infinite scroll handler
  const handleScroll = () => {
    if (!containerRef.current || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 50) {
      const nextStart = startIndex + RESULTS_PER_PAGE;
      if (nextStart <= MAX_RESULTS) {
        setStartIndex(nextStart);
        fetchResults(nextStart);
      }
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }
    return () => {
      if (container) container.removeEventListener("scroll", handleScroll);
    };
  }, [startIndex, loading]);

  return (
    <>
      <MDBox p={2} mt="auto">
        <MDButton variant="gradient" color={color} fullWidth onClick={() => setOpen(true)}>
          AskMe
        </MDButton>
      </MDBox>

      <Modal open={open} onClose={handleClose}>
        <Slide direction="up" in={open} mountOnEnter unmountOnExit>
          <MDBox
            sx={{
              position: "fixed",
              bottom: 0,
              left: 0,
              width: "100%",
              height: "70vh",
              bgcolor: "background.paper",
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              boxShadow: 24,
              p: 2,
              display: "flex",
              flexDirection: "column",
              fontSize: "0.85rem",
            }}
          >
            {/* Header */}
            <MDBox display="flex" justifyContent="space-between" alignItems="center">
              <MDTypography variant="h6">AskMe 🤖</MDTypography>
              <MDButton variant="text" color="secondary" onClick={handleClose}>
                Close
              </MDButton>
            </MDBox>

            {/* Results Area */}
            <MDBox
              ref={containerRef}
              flex={1}
              overflow="auto"
              mt={1}
              display="flex"
              flexDirection="column"
              gap={1}
            >
              {loading && answers.length === 0 && (
                <MDTypography>
                  Typing
                  <span
                    style={{
                      display: "inline-block",
                      animation: "blink 1.4s infinite",
                      marginLeft: 2,
                    }}
                  >
                    .
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      animation: "blink 1.4s infinite 0.2s",
                      marginLeft: 1,
                    }}
                  >
                    .
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      animation: "blink 1.4s infinite 0.4s",
                      marginLeft: 1,
                    }}
                  >
                    .
                  </span>
                </MDTypography>
              )}

              {!loading && answers.length === 0 && question && (
                <MDTypography>No results found 😕</MDTypography>
              )}

              {answers.map((item, index) => {
                const image = item.pagemap?.cse_image?.[0]?.src;
                return (
                  <MDBox
                    key={index}
                    sx={{
                      p: 1,
                      borderRadius: 2,
                      border: "1px solid #ddd",
                      display: "flex",
                      gap: 1,
                      "&:hover": { boxShadow: "0 2px 10px rgba(0,0,0,0.1)" },
                    }}
                  >
                    {image && (
                      <img
                        src={image}
                        alt={item.title}
                        style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 4 }}
                      />
                    )}
                    <MDBox display="flex" flexDirection="column">
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontWeight: "bold", color: "#1a73e8", textDecoration: "none" }}
                      >
                        {item.title}
                      </a>
                      <MDTypography sx={{ fontSize: "0.8rem" }}>{item.snippet}</MDTypography>
                    </MDBox>
                  </MDBox>
                );
              })}

              {loading && answers.length > 0 && <MDTypography>Loading more...</MDTypography>}
            </MDBox>

            {/* Input Area */}
            <MDBox display="flex" gap={1} mt={1}>
              <MDInput
                fullWidth
                multiline
                maxRows={3}
                placeholder="Ask something..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <MDButton
                variant="gradient"
                color="info"
                disabled={loading || !question.trim()}
                onClick={handleAsk}
              >
                Ask
              </MDButton>
            </MDBox>

            <style>
              {`
                @keyframes blink {
                  0% { opacity: 0; }
                  20% { opacity: 1; }
                  100% { opacity: 0; }
                }
              `}
            </style>
          </MDBox>
        </Slide>
      </Modal>
    </>
  );
}

AskMeModal.defaultProps = {
  color: "info",
};

AskMeModal.propTypes = {
  color: PropTypes.oneOf(["primary", "secondary", "info", "success", "warning", "error", "dark"]),
};

export default AskMeModal;
