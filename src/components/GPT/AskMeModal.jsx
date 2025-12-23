import { useState } from "react";
import PropTypes from "prop-types";
import Modal from "@mui/material/Modal";
import Slide from "@mui/material/Slide";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDInput from "components/MDInput";
import MDTypography from "components/MDTypography";

const GOOGLE_API_KEY = "AIzaSyDiUW3llRGzEhJllM1YlGsoiE7rb1MA8iE";
const GOOGLE_CX = "c3b9ea357fcce4405";

function AskMeModal({ color }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setOpen(false);
    setQuestion("");
    setAnswer("");
    setLoading(false);
  };

  const handleAsk = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setAnswer("");

    try {
      const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(
        question
      )}&key=${GOOGLE_API_KEY}&cx=${GOOGLE_CX}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        setAnswer("No results found 😕");
      } else {
        const text = data.items
          .slice(0, 3)
          .map((item) => `• ${item.snippet}`)
          .join("\n\n");
        setAnswer(text);
      }
    } catch (error) {
      setAnswer("Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  };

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
              height: "50vh",
              bgcolor: "background.paper",
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              boxShadow: 24,
              p: 2,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <MDBox display="flex" justifyContent="space-between" alignItems="center">
              <MDTypography variant="h6">AskMe 🤖</MDTypography>
              <MDButton variant="text" color="secondary" onClick={handleClose}>
                Close
              </MDButton>
            </MDBox>

            <MDBox flex={1} overflow="auto" mt={1}>
              {loading && (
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
              {!loading && answer && <MDTypography whiteSpace="pre-line">{answer}</MDTypography>}
            </MDBox>

            <MDBox display="flex" gap={1}>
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
