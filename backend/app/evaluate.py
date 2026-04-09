import os
import sys
import torch
import numpy as np
from torch_geometric.loader import DataLoader
from sklearn.metrics import (
    accuracy_score, 
    precision_recall_fscore_support, 
    roc_auc_score, 
    confusion_matrix,
    classification_report
)
from scipy.stats import chi2_contingency

# Setup paths
APP_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app"
if APP_DIR not in sys.path:
    sys.path.append(APP_DIR)

from model import MultimodalModel
from utils.dataset import MultimodalDataset

# =================================================
# PATH FIXER WRAPPER
# =================================================
class DatasetPathFixer(MultimodalDataset):
    def __getitem__(self, idx):
        line = self.lines[idx]
        parts = [p.strip() for p in line.split(",")] # Strip spaces from all columns
        smri_p, fc_p, label = parts[0], parts[1], parts[2]

        # Remove 'data/' prefix and leading slashes safely
        smri_p = smri_p.replace("data/", "").lstrip("/")
        fc_p = fc_p.replace("data/", "").lstrip("/")

        # Use normpath to fix slash directions for Windows
        full_smri_path = os.path.normpath(os.path.join(self.base_path, smri_p))
        full_fc_path = os.path.normpath(os.path.join(self.base_path, fc_p))

        # Check existence before loading
        if not os.path.exists(full_smri_path):
            raise FileNotFoundError(f"Missing sMRI: {full_smri_path}")
        if not os.path.exists(full_fc_path):
            raise FileNotFoundError(f"Missing fMRI: {full_fc_path}")
            
        smri = torch.tensor(np.load(full_smri_path), dtype=torch.float32)
        fc = np.load(full_fc_path)

        # Graph Preprocessing
        fc_normalized = (fc - fc.mean()) / (fc.std() + 1e-6)
        adj = (fc_normalized > self.fc_thresh)
        edge_index = torch.tensor(np.vstack(np.where(adj)), dtype=torch.long)
        x = torch.ones((fc.shape[0], 1), dtype=torch.float32)
        
        from torch_geometric.data import Data
        graph = Data(x=x, edge_index=edge_index)
        label_tensor = torch.tensor(int(label), dtype=torch.long)

        return smri, graph, label_tensor

# =================================================
# CONFIGURATION
# =================================================
TEST_CSV = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data\train_final.csv" 
BASE_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data" 
MODEL_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\checkpoints\model_balanced.pth"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

def evaluate_model():
    print(f"Loading fixed dataset from: {TEST_CSV}")
    dataset = DatasetPathFixer(csv_file=TEST_CSV, base_path=BASE_PATH, verbose=False)
    loader = DataLoader(dataset, batch_size=8, shuffle=False)

    print(f"Loading model: {MODEL_PATH}")
    model = MultimodalModel(num_classes=4)
    model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
    model.to(DEVICE).eval()

    all_labels, all_preds, all_probs = [], [], []

    print(f"Running inference on {DEVICE}...")
    with torch.no_grad():
        for smri, graph, label in loader:
            # Ensure 5D input for 3D CNN: (Batch, Channel, H, W, D)
            if smri.ndim == 4: 
                smri = smri.unsqueeze(1)
            
            output = model(smri.to(DEVICE), graph.to(DEVICE))
            
            logits = output["logits"]
            probs = torch.softmax(logits, dim=1)
            preds = torch.argmax(probs, dim=1)

            all_labels.extend(label.cpu().numpy())
            all_preds.extend(preds.cpu().numpy())
            all_probs.extend(probs.cpu().numpy())

    # --- CALCULATE METRICS ---
    all_labels = np.array(all_labels)
    all_preds = np.array(all_preds)
    all_probs = np.array(all_probs)
    
    print("\n" + "="*50)
    print(f"Accuracy:    {accuracy_score(all_labels, all_preds):.4f}")
    
    p, r, f1, _ = precision_recall_fscore_support(all_labels, all_preds, average="macro", zero_division=0)
    print(f"Precision:   {p:.4f} (Macro)")
    print(f"Recall:      {r:.4f} (Macro)")
    print(f"F1-Score:    {f1:.4f} (Macro)")
    
    try:
        auc = roc_auc_score(all_labels, all_probs, multi_class="ovr", average="macro")
        print(f"AUC-ROC:     {auc:.4f}")
    except:
        print("AUC-ROC:     N/A")
    
    cm = confusion_matrix(all_labels, all_preds)
    print(f"\nConfusion Matrix:\n{cm}")
    
    
    chi2, p_val, _, _ = chi2_contingency(cm)
    print(f"\nChi-Square P-value: {p_val:.4e}")
    
    print("\nClassification Report:")
    print(classification_report(all_labels, all_preds, 
                                target_names=["HC", "SZ", "BP", "ADHD"], 
                                zero_division=0))

if __name__ == "__main__":
    evaluate_model()