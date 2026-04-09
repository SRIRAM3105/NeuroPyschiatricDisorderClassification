import os
import numpy as np
import matplotlib.pyplot as plt
from sklearn.manifold import TSNE
import pandas as pd

# Configuration
FEAT_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\output_features"
CSV_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data\train_final.csv"
FEATURE_TYPES = ["smri_feat", "fmri_feat", "cmam_feat", "mgm_feat", "f_fused"]
LABEL_MAP = {0: "HC", 1: "SZ", 2: "BP", 3: "ADHD"}
COLORS = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728']

def visualize_all():
    # 1. Load CSV (Handling no-header case)
    df = pd.read_csv(CSV_PATH, header=None, names=['smri_path', 'fc_path', 'label'])
    
    # Setup the plot grid (2 rows, 3 columns)
    fig, axes = plt.subplots(2, 3, figsize=(18, 12))
    axes = axes.flatten()

    for idx, feat_type in enumerate(FEATURE_TYPES):
        features = []
        labels = []
        
        print(f"Processing {feat_type}...")
        for _, row in df.iterrows():
            fname = os.path.basename(str(row['smri_path'])).replace(".npy", "")
            feat_path = os.path.join(FEAT_DIR, f"{fname}_{feat_type}.npy")
            
            if os.path.exists(feat_path):
                feat = np.load(feat_path).flatten()
                features.append(feat)
                labels.append(LABEL_MAP[int(row['label'])])

        if len(features) == 0:
            print(f"Skipping {feat_type}: No files found.")
            continue

        # Run t-SNE
        features = np.array(features)
        tsne = TSNE(n_components=2, perplexity=30, max_iter=1000, random_state=42)
        embeds = tsne.fit_transform(features)

        # Plot on specific subplot
        ax = axes[idx]
        for i, label_name in enumerate(LABEL_MAP.values()):
            mask = np.array(labels) == label_name
            ax.scatter(embeds[mask, 0], embeds[mask, 1], c=COLORS[i], label=label_name, alpha=0.6, s=10)
        
        ax.set_title(f"Feature Space: {feat_type.upper()}")
        ax.legend(prop={'size': 6})

    # Remove the empty 6th subplot
    fig.delaxes(axes[5])
    
    plt.tight_layout()
    save_path = os.path.join(os.path.dirname(FEAT_DIR), "multimodal_evolution_tsne.png")
    plt.savefig(save_path, dpi=300)
    print(f"Comparison plot saved to: {save_path}")
    plt.show()

if __name__ == "__main__":
    visualize_all()