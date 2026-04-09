import numpy as np
import matplotlib.pyplot as plt

fc = np.load("sub-10171_fc.npy")

plt.figure(figsize=(8, 8))
plt.imshow(fc, cmap="coolwarm", vmin=-1, vmax=1)
plt.colorbar(label="Correlation")
plt.title("Functional Connectivity Matrix (Schaefer-400)")
plt.show()

