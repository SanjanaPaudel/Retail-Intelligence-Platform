
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]

STORE_PATH = PROJECT_ROOT / "models" / "store_error_analysis.csv"
FAMILY_PATH = PROJECT_ROOT / "models" / "family_error_analysis.csv"
OUTPUT_DIR = PROJECT_ROOT / "models"


def visualize_errors():
    stores = pd.read_csv(STORE_PATH)
    families = pd.read_csv(FAMILY_PATH)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    # Store-level WAPE
    top_stores = stores.nlargest(10, "WAPE (%)").sort_values("WAPE (%)")

    plt.figure(figsize=(10, 6))
    plt.barh(top_stores["store_nbr"].astype(str), top_stores["WAPE (%)"])
    plt.xlabel("WAPE (%)")
    plt.ylabel("Store Number")
    plt.title("Top 10 Stores with Highest Forecasting Error")
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "store_error_analysis.png", dpi=300)
    plt.close()

    # Product-family WAPE (exclude very low-volume categories)
    families = families[families["actual_sales"] >= 10000]
    top_families = families.nlargest(10, "WAPE (%)").sort_values("WAPE (%)")

    plt.figure(figsize=(12, 7))
    plt.barh(top_families["family"], top_families["WAPE (%)"])
    plt.xlabel("WAPE (%)")
    plt.ylabel("Product Family")
    plt.title("Top 10 Product Families with Highest Forecasting Error")
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "family_error_analysis.png", dpi=300)
    plt.close()

    print("Visualizations saved successfully:")
    print(OUTPUT_DIR / "store_error_analysis.png")
    print(OUTPUT_DIR / "family_error_analysis.png")


if __name__ == "__main__":
    visualize_errors()
