import { useEffect, useState } from "react";
import "./App.css";
import axios from "axios";
import { FaMicrophone } from "react-icons/fa";
import { FaSpinner } from "react-icons/fa";
import { motion } from "framer-motion";
import { ToastContainer, toast, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const geminiApiKey = import.meta.env.VITE_REACT_APP_GEMINI_API_KEY;
const geminiApiUrl = import.meta.env.VITE_REACT_APP_GEMINI_API_URL;

export default function App() {
  const [msg, setMsg] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState("light");
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [recordBoxOpen, setRecordBoxOpen] = useState(false);
  async function getGeminiResponse() {
    if (!msg) return;
    try {
      setIsLoading(true);
      const response = await axios.post(
        geminiApiUrl,
        {
          contents: [{ parts: [{ text: msg }] }],
        },
        {
          headers: {
            "Content-Type": "application/json",
            "X-goog-api-key": geminiApiKey,
          },
        }
      );
      let responseText = response.data.candidates[0].content.parts[0].text;
      setChatHistory((prev) => [...prev, { user: msg, bot: responseText }]);
      setMsg("");
    } catch (error) {
      console.error(error);
      toast.error(
        error.message == "Network Error"
          ? "Please check your network connection"
          : error.message,
        {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "colored",
          transition: Bounce,
        }
      );
    } finally {
      setIsLoading(false);
    }
  }

  // Setup Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false; // stop after pause
      recog.interimResults = true;
      recog.lang = "en-US";

      recog.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setMsg(transcript);
      };

      recog.onend = () => {
        setListening(false);
        // Optionally auto-send message when user stops talking
        if (msg.trim()) {
          getGeminiResponse();
        }
      };

      setRecognition(recog);
    } else {
      alert("Speech Recognition not supported in this browser");
    }
  }, []);

  const toggleMic = () => {
    if (recognition) {
      if (!listening) {
        setRecordBoxOpen(true);
        recognition.start();
        setListening(true);
      } else {
        recognition.stop();
        setRecordBoxOpen(false);
        setListening(false);
      }
    }
  };

  // Theme toggle
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const closeRecordBox = () => {
    recognition.stop();
    setRecordBoxOpen(false);
    setListening(false);
  };

  useEffect(() => {
    const chatbox = document.querySelector(".chatbox");
    if (chatbox) {
      chatbox.scrollTop = chatbox.scrollHeight;
    }
  }, [chatHistory]);

  return (
    <div className="to-pink-100 from-slate-100 from-slate-50 bg-gradient-to-t dark:to-slate-800 dark:from-slate-900 dark:from-slate-950 dark:text-white">
      <ToastContainer />
      <div className="flex flex-col h-screen">
        {/* Header with Theme Toggle */}
        <div className="p-5 font-bold flex items-center justify-between">
          <p className="text-2xl">AI Chatbot</p>

          <div className="relative bg-slate-200 dark:bg-slate-700/80 p-1 rounded-xl flex justify-between border border-slate-300 dark:border-slate-600">
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className={`absolute top-1 bottom-1 w-1/2 rounded-lg ${
                theme === "light"
                  ? "left-1 bg-slate-400"
                  : "right-1 bg-slate-900"
              }`}
            />
            <button
              onClick={() => setTheme("light")}
              className={`relative z-10 w-1/2 p-1.5 rounded-lg ${
                theme === "light" ? "text-white" : "dark:text-slate-200"
              }`}
            >
              Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`relative z-10 w-1/2 p-1.5 rounded-lg ${
                theme === "dark" ? "text-white" : "dark:text-slate-200"
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        {/* Chat History */}
        <div className="chatbox">
          {chatHistory.map((history, i) => (
            <div key={i}>
              <div className="message user text-black bg-blue-300 ">
                <strong>You:</strong> {history.user}
              </div>
              <div className="message bot text-black bg-white dark:bg-gray-600 dark:text-white">
                <strong>Bot:</strong> {history.bot}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message bot text-black bg-gray-50 dark:bg-gray-500 dark:text-white">
              <strong>Bot:</strong>
              <div className="loading-spinner">
                <FaSpinner className="animate-spin" />
              </div>
            </div>
          )}
          {chatHistory.length === 0 && !isLoading && (
            <div className="default-caption">
              <center>
                <p>Are you ready to chat with Ai Chatbot🚀?</p>
              </center>
            </div>
          )}
        </div>

        {/* Mic Button with Animation */}
        {recordBoxOpen && (
          <center className="bg-transparent">
            <motion.div
              className="bg-slate-300 dark:bg-slate-600 relative md:w-1/4 w-2/4 h-36 p-5 rounded-2xl shadow-lg"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              onKeyDown={(e) => e.key === "Escape" && closeRecordBox()}
            >
              <motion.div
                onClick={toggleMic}
                className="bg-[conic-gradient(at_50%_50%,#ff0057,#ff7b00,#f9ff00,#00ff73,#00c3ff,#7700ff,#ff00e1,#ff0057)] rounded-full h-[80px] w-[80px] flex items-center justify-center cursor-pointer"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onKeyDown={(e) => e.key === "Escape" && closeRecordBox()}
                animate={{
                  scale: listening ? [1, 1.2, 1] : 1,
                }}
                transition={{
                  duration: 1.5,
                  repeat: listening ? Infinity : 0,
                  repeatType: "mirror",
                }}
              >
                <motion.div
                  onKeyDown={(e) => e.key === "Escape" && closeRecordBox()}
                  className="text-5xl text-white bg-blue-600 border w-fit p-3 rounded-full shadow-md"
                >
                  <FaMicrophone />
                </motion.div>
              </motion.div>
              <p className="text-slate-600 dark:text-slate-400 mt-3 text-sm">
                {listening ? "Listening..." : "(Click mic to start talking)"}
              </p>
            </motion.div>
          </center>
        )}
        {/* Input Box */}
        <div className="input-box dark:border-0 border border-slate-400 bg-slate-200 rounded-t-2xl dark:bg-slate-600">
          <button
            className="p-3 border border-transparent text-2xl hover:border-gray-500 dark:hover:bg-slate-700 rounded-lg hover:bg-slate-300/80"
            onClick={toggleMic}
            onKeyDown={(e) => {
              if (e.key === "Escape") closeRecordBox();
              if (e.key === "Enter") getGeminiResponse();
            }}
          >
            <FaMicrophone />
          </button>
          <input
            type="text"
            name="user_input"
            placeholder="Type your message..."
            className="dark:text-white"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && getGeminiResponse()}
            required
            autoFocus
          />
          <input
            type="button"
            value="Send"
            className="text-white font-medium bg-gradient-to-l dark:to-blue-500 dark:from-blue-400 dark:from-blue-300 to-indigo-500 from-indigo-400 from-indigo-300"
            onClick={getGeminiResponse}
          />
        </div>
      </div>
    </div>
  );
}
