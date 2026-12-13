export interface QuizQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const QUESTION_BANK: QuizQuestion[] = [
  {
    id: "training-data",
    topic: "Foundations",
    prompt: "What is the main purpose of training data in machine learning?",
    options: [
      "To give a model examples from which it can learn patterns",
      "To guarantee that a model will always be correct",
      "To replace the need to evaluate a model",
      "To tell a model exactly what every future input will be",
    ],
    answerIndex: 0,
    explanation: "Training data provides examples that a learning algorithm uses to adjust a model's parameters. It cannot guarantee correctness on new inputs, so evaluation on separate data matters.",
  },
  {
    id: "supervised-learning",
    topic: "Learning methods",
    prompt: "Which example best describes supervised learning?",
    options: [
      "A system groups articles without being given categories",
      "A model learns from examples paired with the right answers",
      "A robot learns only by exploring without feedback",
      "A program follows a fixed list of hand-written rules",
    ],
    answerIndex: 1,
    explanation: "Supervised learning uses labeled examples: each training input is paired with a target, such as an image paired with its correct class.",
  },
  {
    id: "overfitting",
    topic: "Learning methods",
    prompt: "A model scores very well on its practice examples but poorly on new examples. What is the most likely issue?",
    options: ["Underfitting", "Overfitting", "Encryption", "Tokenization"],
    answerIndex: 1,
    explanation: "Overfitting happens when a model fits details in its training examples too closely and does not generalize well to unseen data.",
  },
  {
    id: "llm-next-token",
    topic: "Language models",
    prompt: "At a high level, what does a large language model typically do when generating text?",
    options: [
      "Search a complete database of every possible answer",
      "Predict likely next tokens from the text and context so far",
      "Verify every statement against live sources by default",
      "Reason exactly like a human reader",
    ],
    answerIndex: 1,
    explanation: "Many language models generate text by estimating a distribution over likely next tokens, then selecting tokens repeatedly. This can produce fluent text without guaranteeing factual accuracy.",
  },
  {
    id: "hallucination",
    topic: "Responsible use",
    prompt: "What does it mean when an AI assistant hallucinates?",
    options: [
      "It responds with confident-sounding content that is false or unsupported",
      "It refuses to answer every difficult question",
      "It learns a new fact permanently during one chat",
      "It detects every bias in its training data",
    ],
    answerIndex: 0,
    explanation: "A hallucination is generated information that may sound plausible but is inaccurate or unsupported. Important claims should be checked against reliable sources.",
  },
  {
    id: "validation-data",
    topic: "Evaluation",
    prompt: "Why keep validation data separate from training data?",
    options: [
      "To estimate how well model choices generalize beyond the examples used to fit parameters",
      "To make the training set larger without changing it",
      "To guarantee the model has no bias",
      "To let the model see the answers twice",
    ],
    answerIndex: 0,
    explanation: "Validation data helps compare models and tune choices without using the training examples for every decision. A separate test set is often reserved for a final, less biased evaluation.",
  },
  {
    id: "bias-source",
    topic: "Responsible use",
    prompt: "Which statement about bias in AI systems is most accurate?",
    options: [
      "Bias can enter through data, problem design, measurement, or deployment",
      "A larger model is automatically fair",
      "Removing demographic labels guarantees no bias",
      "Bias only occurs when a programmer intends it",
    ],
    answerIndex: 0,
    explanation: "Bias can arise at multiple stages, including which data is collected, how outcomes are defined, and how a system is used. It needs evaluation in context, not a single automatic fix.",
  },
  {
    id: "classification-regression",
    topic: "Learning methods",
    prompt: "Which task is a classification problem?",
    options: [
      "Predicting tomorrow's temperature in degrees",
      "Estimating the price of a house",
      "Labeling an email as spam or not spam",
      "Calculating the distance between two cities",
    ],
    answerIndex: 2,
    explanation: "Classification predicts a category or class, such as spam versus not spam. Predicting a numeric quantity is usually regression.",
  },
  {
    id: "generative-ai",
    topic: "Generative AI",
    prompt: "What makes a generative AI system generative?",
    options: [
      "It creates new content, such as text, images, or audio, based on learned patterns",
      "It only sorts existing files into folders",
      "It always retrieves a verbatim copy from the web",
      "It can only produce content that appeared in training data unchanged",
    ],
    answerIndex: 0,
    explanation: "Generative systems produce new outputs by sampling or otherwise decoding learned patterns. Their output is not necessarily a verbatim retrieval or guaranteed to be original in every legal sense.",
  },
  {
    id: "privacy-minimization",
    topic: "Responsible use",
    prompt: "A school wants to use AI to summarize student work. What is a sensible privacy-first step?",
    options: [
      "Send all student records to any tool that offers a free trial",
      "Share only the data needed, and check the tool's data handling rules first",
      "Assume student data is public once it is typed into a chatbot",
      "Store every prompt forever in a public repository",
    ],
    answerIndex: 1,
    explanation: "Data minimization reduces exposure. Before sending student work to a service, check institutional policy, consent requirements, retention, and whether the provider uses inputs for training.",
  },
  {
    id: "reinforcement-learning",
    topic: "Learning methods",
    prompt: "In reinforcement learning, what does a reward signal generally do?",
    options: [
      "Provides feedback about the desirability of an action or outcome",
      "Labels every possible input with a correct class",
      "Encrypts the model's training examples",
      "Proves that the agent's policy is safe in every situation",
    ],
    answerIndex: 0,
    explanation: "A reward signal gives feedback that an agent uses to learn which actions tend to produce desirable outcomes. Reward design can be difficult and does not itself prove safety.",
  },
  {
    id: "retrieval-augmented",
    topic: "Language models",
    prompt: "What is a common purpose of retrieval-augmented generation (RAG)?",
    options: [
      "Retrieve relevant external information and provide it as context to a language model",
      "Train a model without any data",
      "Ensure every retrieved document is correct and unbiased",
      "Replace all human review with a model",
    ],
    answerIndex: 0,
    explanation: "RAG retrieves potentially relevant source material and includes it in a model's context. Retrieval can improve grounding, but source quality and the generated answer still need checking.",
  },
];