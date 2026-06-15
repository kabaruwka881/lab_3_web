function createArrGraph(data, key) {

    const groupObj = d3.group(data, d => d[key]);
    let arrGraph = [];
    for (let entry of groupObj) {
        let minMax = d3.extent(entry[1].map(d => d['Высота']));
        arrGraph.push({ labelX: entry[0], values: minMax });
    }
    if (key === "Год") {
        arrGraph.sort((a, b) => a.labelX - b.labelX);
    } else {
        arrGraph.sort((a, b) => String(a.labelX).localeCompare(String(b.labelX), "ru"));
    }
    return arrGraph;
}

function drawGraph(data, settings) {
    d3.select("svg").style("display", "block");
    const keyX = settings.keyX;
    const selectedValues = settings.values;
    const chartType = settings.chartType;

    // создаем массив для построения графика
    const arrGraph = createArrGraph(data, keyX);

    let svg = d3.select("svg")
    svg.selectAll('*').remove();
    // создаем словарь с атрибутами области вывода графика
    const attr_area = {
        width: parseFloat(svg.style('width')),
        height: parseFloat(svg.style('height')),
        marginX: 50,
        marginY: 50
    }

    const series = getHeightSeries(selectedValues);

    // создаем шкалы преобразования и выводим оси
    const [scX, scY] = createAxis(svg, arrGraph, attr_area, series);

    // рисуем график
    if (chartType === "bar") {
        createBarChart(svg, arrGraph, scX, scY, attr_area, series);
    } else {
        createScatterChart(svg, arrGraph, scX, scY, attr_area, series);
    }

}

function getHeightSeries(selectedValues) {
    const seriesList = {
        min: { name: "Минимум", valueIndex: 0, color: "blue" },
        max: { name: "Максимум", valueIndex: 1, color: "red" }
    };

    return selectedValues.map(value => seriesList[value]);
}

function createAxis(svg, data, attr_area, series) {
    // находим интервал значений, которые нужно отложить по оси OY
    // минимальное и максимальное значение выбранных высот
    const values = data.flatMap(d => series.map(item => d.values[item.valueIndex]));
    const [min, max] = d3.extent(values);
    // функция интерполяции значений на оси
    // по оси ОХ текстовые значения
    const scaleX = d3.scaleBand()
        .domain(data.map(d => d.labelX))
        .range([0, attr_area.width - 2 * attr_area.marginX]);

    const scaleY = d3.scaleLinear()
        .domain([min * 0.85, max * 1.1])
        .range([attr_area.height - 2 * attr_area.marginY, 0]);

    // создание осей
    const axisX = d3.axisBottom(scaleX); // горизонтальная
    const axisY = d3.axisLeft(scaleY); // вертикальная
    // отрисовка осей в SVG-элементе
    svg.append("g")
        .attr("transform", `translate(${attr_area.marginX},
 ${attr_area.height - attr_area.marginY})`)
        .call(axisX)
        .selectAll("text") // подписи на оси - наклонные
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", d => "rotate(-45)");

    svg.append("g")
        .attr("transform", `translate(${attr_area.marginX},
${attr_area.marginY})`)
        .call(axisY);

    return [scaleX, scaleY]
}

function createScatterChart(svg, data, scaleX, scaleY, attr_area, series) {
    const r = 3;
    series.forEach(item => {
        svg.selectAll(".dot-" + item.valueIndex)
            .data(data)
            .enter()
            .append("circle")
            .attr("class", "dot-" + item.valueIndex)
            .attr("r", d => {
                if (d.values[0] === d.values[1] && series.length > 1) {
                    return item.valueIndex === 0 ? 2 : 3;
                }
                return r;
            })
            .attr("cx", d => scaleX(d.labelX) + scaleX.bandwidth() / 2)
            .attr("cy", d => scaleY(d.values[item.valueIndex]))
            .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`)
            .style("fill", item.color)
    });
}

function createBarChart(svg, data, scaleX, scaleY, attr_area, series) {
    const innerScaleX = d3.scaleBand()
        .domain(series.map(item => item.name))
        .range([0, scaleX.bandwidth()])
        .padding(0.1);

    const chart = svg.append("g")
        .attr("transform", `translate(${attr_area.marginX}, ${attr_area.marginY})`);

    series.forEach(item => {
        chart.selectAll(".bar-" + item.valueIndex)
            .data(data)
            .enter()
            .append("rect")
            .attr("class", "bar-" + item.valueIndex)
            .attr("x", d => scaleX(d.labelX) + innerScaleX(item.name))
            .attr("y", d => scaleY(d.values[item.valueIndex]))
            .attr("width", innerScaleX.bandwidth())
            .attr("height", d => scaleY.range()[0] - scaleY(d.values[item.valueIndex]))
            .style("fill", item.color);
    });
}
