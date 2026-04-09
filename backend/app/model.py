import torch
import torch.nn as nn
from encoders.smri_encoder import SMRIEncoder
from encoders.fmri_gat_encoder import FMRIEncoder
from fusion.cmam import CMAM
from fusion.mgm import MGM
from fusion.cross_modal_transformer import CrossModalTransformer

class MultimodalModel(nn.Module):
    def __init__(self, num_classes=4):
        super().__init__()

        self.smri_enc = SMRIEncoder()
        self.fmri_enc = FMRIEncoder()

        self.cmam = CMAM(128)
        self.mgm = MGM(128)
        self.trans = CrossModalTransformer(128)

        self.classifier = nn.Linear(128, num_classes)

    def forward(self, smri, graph):
        Fs = self.smri_enc(smri)          # sMRI features
        Ff = self.fmri_enc(graph)         # fMRI features

        Fcmam = self.cmam(Fs, Ff)
        Fmgm  = self.mgm(Fcmam, Ff)
        Ffuse = self.trans(Fmgm, Ff)


        out = self.classifier(Ffuse)

        return {
            "logits": out,
            "Fs": Fs,
            "Ff": Ff,
            "Fcmam": Fcmam,
            "Fmgm": Fmgm,
            "Ffuse": Ffuse
        }
