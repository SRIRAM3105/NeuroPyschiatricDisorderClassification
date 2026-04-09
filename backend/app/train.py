import os
import sys
import torch
import torch.nn as nn
import torch.optim as optim
from torch_geometric.loader import DataLoader

# Setup paths to ensure internal modules are found
APP_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app"
if APP_DIR not in sys.path:
    sys.path.append(APP_DIR)

from model import MultimodalModel
from utils.dataset import MultimodalDataset

# =================================================
# PATH FIXER WRAPPER (Ensures Windows paths work)
# =================================================
class DatasetPathFixer(MultimodalDataset):
    def __getitem__(self, idx):
        line = self.lines[idx] 
        parts = [p.strip() for p in line.split(",")]
        smri_p, fc_p, label = parts[0], parts[1], parts[2]
        
        # Clean paths to remove 'data/' and leading slashes
        smri_p = smri_p.replace("data/", "").lstrip("/")
        fc_p = fc_p.replace("data/", "").lstrip("/")
        
        full_smri_path = os.path.normpath(os.path.join(self.base_path, smri_p))
        full_fc_path = os.path.normpath(os.path.join(self.base_path, fc_p))
        
        smri = torch.tensor(np.load(full_smri_path), dtype=torch.float32)
        fc = np.load(full_fc_path)
        
        # Normalize FC and build graph
        fc_norm = (fc - fc.mean()) / (fc.std() + 1e-6)
        adj = (fc_norm > self.fc_thresh)
        edge_index = torch.tensor(np.vstack(np.where(adj)), dtype=torch.long)
        x = torch.ones((fc.shape[0], 1), dtype=torch.float32)
        
        from torch_geometric.data import Data
        graph = Data(x=x, edge_index=edge_index)
        return smri, graph, torch.tensor(int(label), dtype=torch.long)

# =================================================
# TRAINING CONFIGURATION
# =================================================
def train_model():
    # File Paths
    TRAIN_CSV = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data\train_final.csv"
    BASE_PATH = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\data"
    CHECKPOINT_DIR = r"C:\Users\acer\Desktop\mri-ui\mri-ui\backend\app\checkpoints"
    os.makedirs(CHECKPOINT_DIR, exist_ok=True)

    # Hyperparameters
    BATCH_SIZE = 8
    LEARNING_RATE = 0.0001
    EPOCHS = 20
    DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

    # 1. Load Data
    dataset = DatasetPathFixer(csv_file=TRAIN_CSV, base_path=BASE_PATH, verbose=False)
    loader = DataLoader(dataset, batch_size=BATCH_SIZE, shuffle=True)

    # 2. Initialize Model
    model = MultimodalModel(num_classes=4).to(DEVICE)
    
    # 3. WEIGHTED CROSS ENTROPY [The "Weighted" Part]
    # We give higher weights to smaller classes (SZ, BP, ADHD) so the model focuses on them.
    # Order: [HC, SZ, BP, ADHD]
    class_weights = torch.tensor([1.0, 2.0, 2.0, 2.5]).to(DEVICE)
    criterion = nn.CrossEntropyLoss(weight=class_weights)

    # 4. Optimizer
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE, weight_decay=1e-5)

    print(f"Starting training on {DEVICE}...")
    model.train()

    for epoch in range(EPOCHS):
        total_loss = 0
        correct = 0
        total = 0

        for smri, graph, labels in loader:
            # Ensure 5D input for 3D CNN: (B, C, H, W, D)
            if smri.ndim == 4: smri = smri.unsqueeze(1)
            
            smri, graph, labels = smri.to(DEVICE), graph.to(DEVICE), labels.to(DEVICE)

            # Forward pass
            optimizer.zero_grad()
            output = model(smri, graph)
            logits = output["logits"]

            # Calculate Loss [The "Entropy" Part]
            loss = criterion(logits, labels)
            
            # Backward pass & Optimize
            loss.backward()
            optimizer.step()

            total_loss += loss.item()
            
            # Track Accuracy
            preds = torch.argmax(logits, dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)

        avg_loss = total_loss / len(loader)
        acc = correct / total
        print(f"Epoch [{epoch+1}/{EPOCHS}] - Loss: {avg_loss:.4f} - Acc: {acc:.4f}")

    # Save the fine-tuned model
    save_path = os.path.join(CHECKPOINT_DIR, "model_improved1.pth")
    torch.save(model.state_dict(), save_path)
    print(f"Fine-tuned model saved to {save_path}")

if __name__ == "__main__":
    import numpy as np
    train_model()