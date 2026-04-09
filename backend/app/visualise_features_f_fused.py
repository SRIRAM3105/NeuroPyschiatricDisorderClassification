import os
import numpy as np
import matplotlib.pyplot as plt
from sklearn.manifold import TSNE
import pandas as pd

# Path to your extracted features and the original CSV for labels
FEAT_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\output_features"
CSV_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data\train_final.csv"

def plot_tsne():
    # 1. Load CSV - explicitly stating no header and providing names
    # This matches the structure: smri_path, fc_path, label
    try:
        df = pd.read_csv(CSV_PATH, header=None, names=['smri_path', 'fc_path', 'label'])
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return
    
    # Map label numbers to names for the plot legend
    label_map = {0: "HC", 1: "SZ", 2: "BP", 3: "ADHD"}
    
    features = []
    labels = []

    print("Loading f_fused embeddings...")
    for _, row in df.iterrows():
        # Get the filename from the path
        raw_path = str(row['smri_path'])
        
        # Clean the path just like in dataset.py
        fname = os.path.basename(raw_path).replace(".npy", "")
        feat_path = os.path.join(FEAT_DIR, f"{fname}_f_fused.npy")
        
        if os.path.exists(feat_path):
            feat = np.load(feat_path).flatten()
            features.append(feat)
            labels.append(label_map[int(row['label'])])

    if len(features) == 0:
        print(f"Error: No feature files found in {FEAT_DIR}")
        return

    features = np.array(features)
    
    # 2. Run t-SNE
    print(f"Running t-SNE on {len(features)} samples...")
    # Using max_iter for newer scikit-learn compatibility
    tsne = TSNE(n_components=2, perplexity=30, max_iter=1000, random_state=42)
    embeddings_2d = tsne.fit_transform(features)

    # 3. Plotting
    plt.figure(figsize=(10, 7))
    unique_labels = list(label_map.values())
    colors = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728']

    for i, label_name in enumerate(unique_labels):
        mask = np.array(labels) == label_name
        plt.scatter(embeddings_2d[mask, 0], embeddings_2d[mask, 1], 
                    c=colors[i], label=label_name, alpha=0.7, edgecolors='w')

    plt.title("t-SNE Visualization of Deep Fused Embeddings (F_fused)")
    plt.xlabel("t-SNE Dimension 1")
    plt.ylabel("t-SNE Dimension 2")
    plt.legend()
    plt.grid(True, linestyle='--', alpha=0.6)
    
    save_path = os.path.join(os.path.dirname(FEAT_DIR), "feature_visualization.png")
    plt.savefig(save_path)
    print(f"Visualization saved to: {save_path}")
    plt.show()

if __name__ == "__main__":
    plot_tsne()