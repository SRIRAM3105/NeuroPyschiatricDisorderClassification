import os
import numpy as np
import pandas as pd
from sklearn.metrics import silhouette_score
import matplotlib.pyplot as plt

# Configuration
FEAT_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\output_features"
CSV_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data\train_final.csv"
FEATURE_TYPES = ["smri_feat", "fmri_feat", "cmam_feat", "mgm_feat", "f_fused"]

def calculate_metrics():
    # 1. Load CSV
    df = pd.read_csv(CSV_PATH, header=None, names=['smri_path', 'fc_path', 'label'])
    
    results = {}

    for feat_type in FEATURE_TYPES:
        features = []
        labels = []
        
        print(f"Calculating Silhouette for {feat_type}...")
        for _, row in df.iterrows():
            fname = os.path.basename(str(row['smri_path'])).replace(".npy", "")
            feat_path = os.path.join(FEAT_DIR, f"{fname}_{feat_type}.npy")
            
            if os.path.exists(feat_path):
                feat = np.load(feat_path).flatten()
                features.append(feat)
                labels.append(int(row['label']))

        if len(features) > 0:
            # 2. Calculate Silhouette Score
            score = silhouette_score(np.array(features), np.array(labels))
            results[feat_type.upper()] = score

    # 3. Create Bar Chart
    plt.figure(figsize=(10, 6))
    bars = plt.bar(results.keys(), results.values(), color=['#3498db', '#3498db', '#e67e22', '#e67e22', '#2ecc71'])
    
    plt.title("Clustering Quality (Silhouette Score) across Model Layers")
    plt.ylabel("Silhouette Score (Higher is Better)")
    plt.ylim(0, max(results.values()) + 0.1)
    
    # Add labels on top of bars
    for bar in bars:
        yval = bar.get_height()
        plt.text(bar.get_x() + bar.get_width()/2, yval + 0.01, round(yval, 3), ha='center', va='bottom')

    save_path = os.path.join(os.path.dirname(FEAT_DIR), "silhouette_scores.png")
    plt.savefig(save_path)
    print(f"Metrics saved to: {save_path}")
    plt.show()

    # Print table for report
    print("\n--- Summary Table ---")
    print(f"{'Layer':<15} | {'Silhouette Score':<15}")
    print("-" * 35)
    for layer, score in results.items():
        print(f"{layer:<15} | {score:<15.4f}")

if __name__ == "__main__":
    calculate_metrics()