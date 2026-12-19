
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]

RESULT_PATH = PROJECT_ROOT / "models" / "model_comparison.csv"
OUTPUT_PATH = PROJECT_ROOT / "models" / "model_comparison.png"


def visualize_comparison():
    results = pd.read_csv(RESULT_PATH)

    metrics = ["MAE", "RMSE", "R2"]

    fig, axes = plt.subplots(1, 3, figsize=(16, 5))

    for ax, metric in zip(axes, metrics):
        results_sorted = results.sort_values(
            metric,
            ascending=(metric != "R2")
        )

        ax.barh(results_sorted["Model"], results_sorted[metric])
        ax.set_title(f"Model Comparison - {metric}")
        ax.set_xlabel(metric)

    plt.tight_layout()
    plt.savefig(OUTPUT_PATH, dpi=300, bbox_inches="tight")
    plt.close()

    print("Comparison chart saved to:", OUTPUT_PATH)


if __name__ == "__main__":
    visualize_comparison()
