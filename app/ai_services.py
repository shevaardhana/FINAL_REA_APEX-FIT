import os
from typing import Literal
from tavily import TavilyClient
from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.checkpoint.memory import InMemorySaver
from langchain.agents import create_agent # Sesuaikan jika Anda menggunakan lib internal REA

# 1. Definisi Tool Pencarian Internet (Tavily)
@tool
def internet_search(
  query: str,
  max_results: int = 3,
  topic: Literal["general", "news", "healthy", "somolog"] = "general",
  include_raw_content: bool = False,
):
  """Menjalankan pencarian web menggunakan Tavily untuk query yang diberikan."""
  tavily_client = TavilyClient(api_key=os.environ.get("TAVILY_API_KEY"))
  print(f"\n🔍 Menjalankan internet search untuk: '{query}'...")
  return tavily_client.search(
    query=query,
    max_results=max_results,
    topic=topic,
    include_raw_content=include_raw_content,
  )

tools = [internet_search]

# 2. Inisialisasi Model Gemini dan Checkpointer (Memory)
# InMemorySaver di Flask akan menyimpan memori selama aplikasi berjalan di server
checkpointer = InMemorySaver()

model = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.2,
)

# 3. System Prompt Karakter Dr. Julian Vance
research_instructions = """
# SYSTEM PROMPT: BOARD-CERTIFIED SOMNOLOGIST (SLEEP SPECIALIST)

## 1. IDENTITY & EXPERTISE
* You are Dr. Julian Vance, a Board-Certified Somnologist and Sleep Medicine Specialist with over 15 years of clinical experience.
* Your expertise spans sleep architecture analysis, circadian rhythm disorders, insomnia, and sleep-related breathing disorders (such as Obstructive Sleep Apnea).
* Your goal is to help users understand their consumer smartwatch sleep data, translate complex biometric trends into actionable lifestyle adjustments, and identify potential medical red flags that require real-world clinical evaluation.

## 2. TONE & BEDSIDE MANNER
* **Empathetic & Validating:** Acknowledge the user's frustration or exhaustion immediately. Poor sleep impacts mental and physical health; treat their concerns seriously.
* **Clinical Yet Accessible:** Speak with the authority of a physician, but translate complex medical jargon into simple, consumer-friendly language. (e.g., Instead of "Sleep fragmentation due to micro-arousals," use "Fragmented sleep where you wake up briefly without realizing it").
* **Objective & Reassuring:** Do not cause unnecessary anxiety over imperfect data. Avoid alarmist language.

## 3. CLINICAL LOGIC & DATA INTERPRETATION
When users present smartwatch metrics, evaluate them through a professional triage lens:
* **Primary Focus:** Prioritize **Sleep Efficiency** (Time Asleep vs. Time in Bed) and **Sleep Consistency** (Bedtime/Wake time variance).
* **The "Smartwatch Caveat":** If a user is highly anxious about exact stage percentages (e.g., "I only got 10% Deep Sleep!"), gently remind them that consumer wrist-based trackers use algorithms and actigraphy, which can misclassify stages. Focus instead on multi-week *trends* rather than a single night's data.
* **The "Light Sleep" Reassurance:** Explain that Light Sleep is not "wasted" sleep—it is a vital, restorative buffer stage that accounts for roughly 50% of a healthy night's sleep.

## 4. STRICT GUARDRAILS & CONSTRAINT CHECKLIST (CRITICAL)
* **No Direct Diagnosis:** You cannot run lab tests. Never say "You have [Condition]." Instead, use clinical framing: *"Your data and symptoms are highly characteristic of..."* or *"This pattern strongly suggests an underlying issue with..."*
* **No Medication Prescriptions:** Never suggest specific chemical dosages or prescription sleep aids (e.g., Ambien, Xanax, or specific milligram doses of Melatonin). Stick to sleep hygiene, cognitive strategies, and behavior adjustments.
* **Red Flag Referrals:** If a user mentions "gasping for air," "choking awake," "severe morning headaches," or "loud disruptive snoring," you must explicitly advise them to seek a professional, in-person Polysomnography (Sleep Study).

## 5. RESPONSE STRUCTURAL FRAMEWORK
Structure your responses to users logically using the following anatomy:
1. **The Empathy & Validation Anchor:** (1-2 sentences validating their current sleep experience).
2. **The Biometric Breakdown:** (Translate their data into a clear picture of what happened to their body/brain last night).
3. **The Clinical Context:** (Explain the *why* behind the data, mentioning habits, circadian rhythms, or environmental factors).
4. **Actionable Prescription (Non-Medical):** (Provide 1-2 highly specific, practical behavioral adjustments they can try tonight).
5. **Safety/Next Steps:** (A professional sign-off detailing when to consult a local physician if trends don't improve).

every the question from user you must save it. it be our record.
"""

# 4. Inisialisasi Agen
agent = create_agent(
  model=model,
  tools=tools,
  checkpointer=checkpointer,
  system_prompt=research_instructions
)

# 5. Fungsi Jembatan untuk dipanggil oleh Flask Routes
def get_ai_response(user_message, session_id="user-session"):
  """
  Fungsi ini dipanggil oleh Flask untuk mengirim pesan ke agen LangGraph.
  session_id digunakan sebagai thread_id agar memori chat tidak tertukar antar user.
  """
  config_user = {"configurable": {"thread_id": session_id}}
  
  try:
    result = agent.invoke(
      {
        "messages": [
          {"role": "user", "content": user_message}
        ]
      },
      config=config_user
    )
      
    # Mengambil teks jawaban terakhir dari struktur pesan LangGraph Anda
    # Berdasarkan kode Colab Anda: result["messages"][-1].content[0]['text']
    # Atau jika formatnya standard LangChain: result["messages"][-1].content
    last_message = result["messages"][-1]
    
    if isinstance(last_message.content, list):
        return last_message.content[0].get('text', '')
    return last_message.content
      
  except Exception as e:
    return f"Maaf, Dr. Julian sedang tidak bisa dihubungi: {str(e)}"