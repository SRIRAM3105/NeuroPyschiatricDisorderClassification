import os
import sys
import numpy as np
import torch
import io
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from torch_geometric.data import Data, Batch

# =================================================
# PROJECT PATH
# =================================================
PROJECT_ROOT = os.path.abspath(os.path.dirname(__file__))
if PROJECT_ROOT not in sys.path:
    sys.path.append(PROJECT_ROOT)

try:
    from model import MultimodalModel
except ImportError:
    print("Ensure model.py is in the backend/app folder")

# =================================================
# INIT
# =================================================
app = FastAPI(title="Multimodal MRI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
NUM_CLASSES = 4
MODEL_PATH = os.path.join(PROJECT_ROOT, "checkpoints/model_improved1.pth")

def load_model():
    model = MultimodalModel(num_classes=NUM_CLASSES)
    if os.path.exists(MODEL_PATH):
        state = torch.load(MODEL_PATH, map_location=DEVICE)
        model.load_state_dict(state)
        print(f"Model loaded successfully from {MODEL_PATH}")
    model.to(DEVICE).eval()
    return model

model = load_model()

# =================================================
# HELPERS
# =================================================
def extract_logits(output):
    if isinstance(output, dict):
        if "logits" in output and output["logits"] is not None:
            return output["logits"]
        elif "out" in output and output["out"] is not None:
            return output["out"]
        else:
            # Just return the first tensor in the dict
            return list(output.values())[0]
    return output

def preprocess_graph(fc_np):
    # Convert numpy to torch tensor
    fc = torch.from_numpy(fc_np).float()
    
    # Node features: Mean connectivity
    x = fc.mean(dim=1, keepdim=True)
    
    # Edge index: indices where connection strength > epsilon
    # This prevents the "Boolean value of Tensor" error
    mask = torch.abs(fc) > 1e-5
    edge_index = mask.nonzero(as_tuple=False).t().contiguous()
    
    data = Data(x=x, edge_index=edge_index)
    return Batch.from_data_list([data])

# =================================================
# ENDPOINTS
# =================================================
@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict_sample")
async def predict_sample(
    file1: UploadFile = File(...), 
    file2: UploadFile = File(...)
):
    try:
        # Load Files
        smri_bytes = await file1.read()
        fmri_bytes = await file2.read()
        
        smri_np = np.load(io.BytesIO(smri_bytes))
        fc_np = np.load(io.BytesIO(fmri_bytes))

        # Convert sMRI (Ensure 4D/5D shape based on your model)
        smri_tensor = torch.from_numpy(smri_np).float()
        if smri_tensor.ndim == 3: # H, W, D -> 1, 1, H, W, D
            smri_tensor = smri_tensor.unsqueeze(0).unsqueeze(0)
        elif smri_tensor.ndim == 4: # C, H, W, D -> 1, C, H, W, D
            smri_tensor = smri_tensor.unsqueeze(0)
            
        smri_tensor = smri_tensor.to(DEVICE)
        
        # Preprocess Graph
        graph_data = preprocess_graph(fc_np).to(DEVICE)

        with torch.no_grad():
            output = model(smri_tensor, graph_data)
            logits = extract_logits(output)
            probs = torch.softmax(logits, dim=1)
            
            conf, pred = torch.max(probs, dim=1)
            
            probs_list = probs.cpu().numpy()[0].tolist()
            pred_class = int(pred.item())
            confidence = float(conf.item())

        return {
    "success": True,
    "prediction": pred_class,                 # renamed
    "probabilities": probs_list,              # renamed
    "confidence": confidence,
    "labels": ["Healthy Control", "Schizophrenia", "Bipolar Disorder", "ADHD"],
    "message": "Inference complete"
}

    except Exception as e:
        import traceback
        print(traceback.format_exc()) # Print full error to terminal
        return JSONResponse(
            status_code=500,
            content={"success": False, "detail": str(e)}
        )