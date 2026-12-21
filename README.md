# Retail Intelligence & Sales Forecasting Platform

An end-to-end data science and machine learning platform for retail analytics, sales forecasting, and inventory planning. The application combines historical sales analysis, predictive modeling, and an interactive dashboard to help users explore retail data and make data-driven decisions.

## Live Application

**Frontend:** [Retail Intelligence Platform](https://retail-intelligence-platform-three.vercel.app/)

**Backend API:** [FastAPI Backend](https://retail-intelligence-platform-t5gc.onrender.com/)

**API Documentation:** [Swagger UI](https://retail-intelligence-platform-t5gc.onrender.com/docs)

## Project Overview

This project uses the Kaggle Store Sales – Time Series Forecasting dataset to analyze retail sales patterns and develop machine learning models for sales prediction.

It includes an interactive dashboard where users can explore historical sales, compare forecasting models, generate sales predictions, receive inventory recommendations, and upload their own datasets for automated analysis.

## Key Features

### 1. Retail Dashboard
- Total historical sales overview.
- Forecasted sales summary.
- Active store and product family statistics.
- Historical sales visualization.
- Actual vs. predicted sales comparison.

### 2. Sales Forecasting
- Sales prediction using historical sales patterns.
- Feature engineering with lag and rolling mean features.
- Multiple machine learning model comparisons.
- XGBoost-based forecasting.

### 3. Model Evaluation
- Mean Absolute Error (MAE).
- Root Mean Squared Error (RMSE).
- R² Score.
- Weighted Absolute Percentage Error (WAPE).
- Forecast accuracy based on WAPE.
- Feature importance analysis using SHAP.

### 4. Inventory Planning
- Inventory reorder recommendations.
- Predicted demand analysis.
- Current stock and lead-time inputs.
- Safety stock consideration.
- Reorder quantity calculation.

### 5. Automated Data Analysis
- CSV and Excel dataset uploads.
- Dataset structure and column analysis.
- Missing value detection.
- Duplicate row detection.
- Numerical and categorical summaries.
- Correlation analysis.
- Date and time-series analysis.

## Application Screenshots

### Dashboard Overview

![Dashboard Overview](screenshots/Dashboard%20Overview_1.png)

![Dashboard Overview - Additional View](screenshots/Dashboard%20Overview_2.png)

### Sales Forecasting

![Sales Forecasting](screenshots/Sales%20Forecasting.png)

### Model Insights

![Model Insights](screenshots/Model%20Insights_1.png)

![Model Insights - Additional View](screenshots/Model%20Insights_2.png)

### Inventory Planning

![Inventory Planning](screenshots/Inventory%20Planning.png)

### Data Analysis

![Data Analysis - Overview](screenshots/Data%20Analysis_1.png)

![Data Analysis - Dataset Summary](screenshots/Data%20Analysis_2.png)

![Data Analysis - Column Overview](screenshots/Data%20Analysis_3.png)

![Data Analysis - Numerical Analysis](screenshots/Data%20Analysis_4.png)

![Data Analysis - Categorical Analysis](screenshots/Data%20Analysis_5.png)

![Data Analysis - Additional Insights](screenshots/Data%20Analysis_6.png)

## Machine Learning Models

Three regression models were evaluated:

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| XGBoost | 63.28 | 215.19 | 0.9694 |
| Random Forest | 66.53 | 221.77 | 0.9675 |
| Linear Regression | 79.73 | 226.73 | 0.9660 |

**Selected Model: XGBoost**

XGBoost achieved the lowest MAE and RMSE among the evaluated models.

Additional evaluation results:

| Metric | Result |
|---|---:|
| WAPE | 13.79% |
| Forecast Accuracy (WAPE-based) | 86.21% |
| MAPE | 40.58% |

*Note: These metrics are based on the chronological validation dataset. Forecast accuracy is calculated as 100% minus WAPE; it should not be interpreted as classification accuracy.*

## Technology Stack

**Data Science & Machine Learning**
- Python
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- SHAP
- Matplotlib

**Backend**
- FastAPI
- Uvicorn
- SQLAlchemy
- Psycopg

**Frontend**
- React
- Vite
- Tailwind CSS
- Recharts
- Axios
- Lucide React

**Database**
- PostgreSQL
- Neon

**Deployment**
- Render – Backend hosting
- Vercel – Frontend hosting

## System Architecture

```mermaid
flowchart TD
    A[Retail Dataset] --> B[Data Preprocessing]
    B --> C[Feature Engineering]
    C --> D[Model Training and Evaluation]
    D --> E[XGBoost Forecasting Model]
    E --> F[FastAPI Backend]
    G[React + Vite Frontend] <--> F
    F <--> H[PostgreSQL - Neon]
    G --> I[Interactive Dashboard]
```

## Project Structure

```text
retail-intelligence-platform/
│
├── data/
│   └── processed/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── models/
│   ├── xgboost_sales_model.pkl
│   ├── model_comparison.csv
│   └── forecast_comparison.csv
│
├── notebooks/
│   └── 01_data_understanding.ipynb
│
├── screenshots/
│   ├── Dashboard Overview_1.png
│   ├── Dashboard Overview_2.png
│   ├── Sales Forecasting.png
│   ├── Model Insights_1.png
│   ├── Model Insights_2.png
│   ├── Inventory Planning.png
│   ├── Data Analysis_1.png
│   ├── Data Analysis_2.png
│   ├── Data Analysis_3.png
│   ├── Data Analysis_4.png
│   ├── Data Analysis_5.png
│   └── Data Analysis_6.png
│
├── src/
│   ├── api/
│   ├── data/
│   ├── db/
│   ├── evaluation/
│   ├── features/
│   └── models/
│
├── requirements.txt
├── render.yaml
└── README.md
```

## Installation and Setup

### Prerequisites
- Python 3.12+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/SanjanaPaudel/Retail-Intelligence-Platform.git

cd Retail-Intelligence-Platform
```

### 2. Set up the Python backend

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL=your_postgresql_connection_string
```

Use your own PostgreSQL connection string. Never commit your `.env` file or expose database credentials.

### 4. Start the backend

```bash
uvicorn src.api.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Dataset

The project uses the [Store Sales – Time Series Forecasting dataset](https://www.kaggle.com/competitions/store-sales-time-series-forecasting/data) from Kaggle.

The dataset contains retail sales information, including:
- Store information.
- Product families.
- Daily sales.
- Promotions.
- Oil prices.
- Holidays and events.
- Transaction records.

Feature engineering includes date-based features, lag features, rolling averages, and encoded categorical variables.

## Important Limitations

- Future promotions, oil prices, and holiday information may not be available when generating forecasts, so some future feature values are carried forward.
- Inventory recommendations depend on user-provided stock levels, lead times, and safety stock assumptions.
- Forecast evaluation results are based on a historical validation period and may not represent future real-world performance.
- The application is a portfolio and demonstration project, not a production-grade enterprise forecasting system.

## Future Improvements

- Integrate real-time retail data sources.
- Improve multi-step forecasting.
- Add interactive forecasting filters.
- Enhance inventory optimization.
- Expand model experimentation and monitoring.

## Author

**Sanjana Paudel**

Software Engineering Undergraduate | Data Science & Machine Learning Enthusiast

- GitHub: [SanjanaPaudel](https://github.com/SanjanaPaudel)
- LinkedIn: [Sanjana Paudel](https://www.linkedin.com/in/sanjanapaudel/)