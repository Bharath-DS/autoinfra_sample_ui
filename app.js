const form = document.getElementById("deployForm");
const statusOutput = document.getElementById("statusOutput");
const outputResult = document.getElementById("outputResult");
const deployBtn = document.getElementById("deployBtn");

function showLoadingAnimation() {
  let dots = 0;
  const interval = setInterval(() => {
    dots = (dots + 1) % 4;
    statusOutput.textContent = "⏳ Deploying" + ".".repeat(dots);
  }, 500);
  return interval;
}

function resetForm() {
  form.reset();
  deployBtn.disabled = false;
  deployBtn.textContent = "Deploy Infrastructure";
}


form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const projectName = document.getElementById("projectName").value.trim();
  const awsRegion = document.getElementById("awsRegion").value;
  const instanceType = document.getElementById("instanceType").value;

  
  deployBtn.disabled = true;
  deployBtn.textContent = "Deploying...";
  statusOutput.textContent = "⏳ Deployment started... please wait.";
  outputResult.textContent = "";

  
  const loadingInterval = showLoadingAnimation();

  try {
    
    const response = await fetch("http://localhost:8080/deploy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectName,
        awsRegion,
        instanceType,
      }),
    });

    clearInterval(loadingInterval); 

    if (!response.ok) {
      throw new Error(`Deployment failed with status ${response.status}`);
    }

    const data = await response.json();

    
    statusOutput.textContent = "✅ Deployment completed successfully!";
    outputResult.textContent = JSON.stringify(data, null, 2);

   
    if (data.elastic_ip || data.live_demo_url || data.s3_bucket_name) {
      outputResult.innerHTML = `
        <b>Elastic IP:</b> ${data.elastic_ip || "N/A"}<br>
        <b>Live Demo URL:</b> <a href="${data.live_demo_url}" target="_blank">${data.live_demo_url}</a><br>
        <b>S3 Bucket:</b> ${data.s3_bucket_name || "N/A"}<br>
      `;
    }
  } catch (error) {
    clearInterval(loadingInterval);
    statusOutput.textContent = "❌ Deployment failed!";
    outputResult.textContent = error.message;
    console.error("Error:", error);
  } finally {
    resetForm();
  }
});
