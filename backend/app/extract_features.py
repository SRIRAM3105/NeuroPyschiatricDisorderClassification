import os
import sys
import torch
import numpy as np
from torch_geometric.loader import DataLoader

# Setup paths
APP_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app"
if APP_DIR not in sys.path:
    sys.path.append(APP_DIR)

from model import MultimodalModel
from utils.dataset import MultimodalDataset

# =================================================
# PATH FIXER WRAPPER (Same as evaluate.py)
# =================================================
class DatasetPathFixer(MultimodalDataset):
    def __getitem__(self, idx):
        line = self.lines[idx]
        parts = [p.strip() for p in line.split(",")]
        smri_p, fc_p, label = parts[0], parts[1], parts[2]
        smri_p = smri_p.replace("data/", "").lstrip("/")
        fc_p = fc_p.replace("data/", "").lstrip("/")
        full_smri_path = os.path.normpath(os.path.join(self.base_path, smri_p))
        full_fc_path = os.path.normpath(os.path.join(self.base_path, fc_p))
        
        smri = torch.tensor(np.load(full_smri_path), dtype=torch.float32)
        fc = np.load(full_fc_path)
        
        fc_normalized = (fc - fc.mean()) / (fc.std() + 1e-6)
        adj = (fc_normalized > self.fc_thresh)
        edge_index = torch.tensor(np.vstack(np.where(adj)), dtype=torch.long)
        x = torch.ones((fc.shape[0], 1), dtype=torch.float32)
        
        from torch_geometric.data import Data
        graph = Data(x=x, edge_index=edge_index)
        return smri, graph, int(label), os.path.basename(smri_p)

# =================================================
# EXTRACTION LOGIC
# =================================================
OUTPUT_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\output_features"
os.makedirs(OUTPUT_DIR, exist_ok=True)

def extract():
    TEST_CSV = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data\train_final.csv" 
    BASE_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data" 
    MODEL_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\checkpoints\model_improved1.pth"
    DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

    dataset = DatasetPathFixer(csv_file=TEST_CSV, base_path=BASE_PATH, verbose=False)
    loader = DataLoader(dataset, batch_size=1, shuffle=False) # Batch 1 to map to filenames

    model = MultimodalModel(num_classes=4)
    model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
    model.to(DEVICE).eval()

    print(f"Extracting features to {OUTPUT_DIR}...")

    with torch.no_grad():
        for smri, graph, label, filename in loader:
            if smri.ndim == 4: smri = smri.unsqueeze(1)
            
            # The model returns all intermediate results in this dict
            output = model(smri.to(DEVICE), graph.to(DEVICE))
            
            # Define what we want to save
            results = {
                "smri_feat": output["Fs"],     # sMRI Encoder output
                "fmri_feat": output["Ff"],     # fMRI GAT Encoder output
                "cmam_feat": output["Fcmam"],  # Cross-modal Attention output
                "mgm_feat":  output["Fmgm"],   # Multimodal Gating output
                "f_fused":   output["Ffuse"]   # Deep Fused Embeddings (Final Transformer output)
            }

            # Save each feature vector as a .npy file
            sample_id = filename[0].replace(".npy", "")
            for name, tensor in results.items():
                save_path = os.path.join(OUTPUT_DIR, f"{sample_id}_{name}.npy")
                np.save(save_path, tensor.cpu().numpy())

    print("Extraction Complete! Check the 'output_features' folder.")

if __name__ == "__main__":
    extract()