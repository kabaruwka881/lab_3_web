document.addEventListener("DOMContentLoaded", function() {

    let hidedButton = false;
    let showHideBtn = document.getElementById("show-hide-button");
    let buildChartBtn = document.getElementById("build-chart-button");
    let chartError = document.getElementById("chart-error");
    let axisXCountry = document.getElementById("axis-x-country");
    let axisXYear = document.getElementById("axis-x-year");
    let axisYMax = document.getElementById("axis-y-max");
    let axisYMin = document.getElementById("axis-y-min");
    let chartType = document.getElementById("chart-type");

    showTable('build', buildings);

    buildChartBtn.addEventListener("click", function() {
        let keyX = axisXYear.checked ? axisXYear.value : axisXCountry.value;
        let selectedValues = [];

        if (axisYMax.checked) {
            selectedValues.push(axisYMax.value);
        }

        if (axisYMin.checked) {
            selectedValues.push(axisYMin.value);
        }

        if (selectedValues.length === 0) {
            document.getElementById("current_svg").style.display = "none";
            chartError.textContent = "Выберите хотя бы одно значение по оси OY";
            d3.select("svg").selectAll("*").remove();
            return;
        }

        chartError.textContent = "";
        drawGraph(buildings, {
            keyX: keyX,
            values: selectedValues,
            chartType: chartType.value
        });
    });
    
    showHideBtn.addEventListener("click", function() {
        if (hidedButton) {
            showTable('build', buildings);
            showHideBtn.value = "Скрыть таблицу";
            hidedButton = false;
        } else {
            hideTable('build');
            showHideBtn.value = "Показать таблицу";
            hidedButton = true;
        }
    });
    
    function updateChartError() {
        if (axisYMax.checked || axisYMin.checked) {
            chartError.textContent = "";
        } else {
            d3.select("svg").style("display", "none");
            chartError.textContent = "Выберите хотя бы одно значение по оси OY";
        }
    }

    axisYMax.addEventListener("change", updateChartError);
    axisYMin.addEventListener("change", updateChartError);


});
