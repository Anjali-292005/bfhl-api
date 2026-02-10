const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());



function fibonacci(n) {
  const result = [];
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    result.push(a);
    [a, b] = [b, a + b];
  }
  return result;
}

function isPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}



async function getAIResponse(question) {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `Answer the following question in ONE WORD only. Do not add any explanation.\nQuestion: ${question}`
              }
            ]
          }
        ]
      }
    );

    const answer =
      response.data.candidates[0].content.parts[0].text;

    return answer.trim(); // now already one word

  } catch (error) {
    console.error("AI ERROR:", error.response?.data || error.message);
    throw new Error("AI failed");
  }
}






app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: "anjali0197.be23@chitkara.edu.in"
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Only one key allowed"
      });
    }

    const key = keys[0];
    let data;

    switch (key) {
      case "fibonacci":
        data = fibonacci(body.fibonacci);
        break;

      case "prime":
        data = body.prime.filter(isPrime);
        break;

      case "hcf":
        data = body.hcf.reduce(gcd);
        break;

      case "lcm":
        data = body.lcm.reduce(lcm);
        break;

      case "AI":
        data = await getAIResponse(body.AI);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          message: "Invalid key"
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: "anjali0197.be23@chitkara.edu.in",
      data
    });

  } catch (error) {
    res.status(500).json({
      is_success: false,
      message: "Server error"
    });
  }
});



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
