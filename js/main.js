let x1 = "Meals";
let my_meals_arr = [];
let currentMealId = "";
let allProducts_list = [];
let selectedGrade = "";
let view_mode_str = "grid";

let foodLog = {};
let my_saved_log_data = localStorage.getItem("myfoodlog");
if (my_saved_log_data != null && my_saved_log_data != undefined) {
    foodLog = JSON.parse(my_saved_log_data);
}

let cal_goal = 2000;
let prot_goal = 50;
let carb_goal = 250;
let fat_goal = 65;

document.addEventListener("DOMContentLoaded", function () {

    setTimeout(function () {
        document.getElementById("app-loading-overlay").style.display = "none";
        console.log("loader hidden successfully!");
    }, 1000);

    let btn1 = document.getElementById("Meals");
    btn1.addEventListener("click", function (e) {
        e.preventDefault();
        let name1 = "Meals";
        showSection(name1);
    });

    document.getElementById("Product").addEventListener("click", function (evt) {
        evt.preventDefault();
        showSection("Product");
    });

    let btn_food = document.getElementById("Food");
    btn_food.addEventListener("click", function (e) {
        e.preventDefault();
        showSection("Food");
    });

    document.getElementById("header-menu-btn").onclick = function() {
        document.getElementById("sidebar").classList.add("sidebar-open");
        document.getElementById("sidebar-overlay").classList.add("active");
    };

    document.getElementById("sidebar-close-btn").onclick = function() {
        document.getElementById("sidebar").classList.remove("sidebar-open");
        document.getElementById("sidebar-overlay").classList.remove("active");
    };

    document.getElementById("sidebar-overlay").addEventListener("click", function () {
        document.getElementById("sidebar").classList.remove("sidebar-open");
        document.getElementById("sidebar-overlay").classList.remove("active");
    });

    document.getElementById("search-input").onkeyup = function() {
        let search_val = document.getElementById("search-input").value;
        if (search_val.length > 1) {
            searchMeals(search_val);
        }
        if (search_val.length == 0) {
            getRandomMeals();
        }
    };

    document.getElementById("back-to-meals-btn").addEventListener("click", function () {
        showSection("Meals");
    });

    document.getElementById("grid-view-btn").onclick = function() {
        view_mode_str = "grid";
        showMeals(my_meals_arr);
    };

    document.getElementById("list-view-btn").onclick = function() {
        view_mode_str = "list";
        showMeals(my_meals_arr);
    };

    document.getElementById("log-meal-btn").addEventListener("click", function () {
        logCurrentMeal();
    });

    document.getElementById("search-product-btn").onclick = function() {
        let input_val = document.getElementById("product-search-input").value;
        if (input_val != "" && input_val != null) {
            searchProducts(input_val);
        }
    };

    document.getElementById("lookup-barcode-btn").onclick = function() {
        let b_val = document.getElementById("barcode-input").value;
        if (b_val != "") {
            lookupBarcode(b_val);
        }
    };

    let filterBtns = document.getElementsByClassName("nutri-score-filter");
    for (let i = 0; i < filterBtns.length; i = i + 1) {
        filterBtns[i].addEventListener("click", function () {
            let g_val = this.getAttribute("data-grade");
            selectedGrade = g_val;
            showProducts();
        });
    }

    let catBtns = document.getElementsByClassName("product-category-btn");
    let j = 0;
    while (j < catBtns.length) {
        catBtns[j].addEventListener("click", function () {
            let tempName = this.textContent.trim();
            searchProductsByCategory(tempName);
        });
        j++;
    }

    document.getElementById("clear-foodlog").onclick = function() {
        let today_date = getToday();
        foodLog[today_date] = [];
        localStorage.setItem("myfoodlog", JSON.stringify(foodLog));
        updateFoodLog();
        alert("Log cleared!");
    };

    let quickBtns = document.getElementsByClassName("quick-log-btn");
    for (let k = 0; k < quickBtns.length; k++) {
        quickBtns[k].onclick = function() {
            let my_txt = this.textContent;
            if (my_txt.indexOf("Log a Meal") != -1) {
                showSection("Meals");
            } else if (my_txt.indexOf("Scan Product") != -1) {
                showSection("Product");
            } else if (my_txt.indexOf("Custom Entry") != -1) {
                addCustomFood();
            }
        };
    }

    B();
    getRandomMeals();

});

function showSection(sec_name) {
    x1 = sec_name;

    if (sec_name == "Meals") {
        document.getElementById("search-filters-section").style.display = "block";
        document.getElementById("meal-categories-section").style.display = "block";
        document.getElementById("all-recipes-section").style.display = "block";
        document.getElementById("products-section").style.display = "none";
        document.getElementById("foodlog-section").style.display = "none";
        document.getElementById("meal-details").style.display = "none";
        document.querySelector("#header h1").textContent = "Meals & Recipes";
    }

    if (sec_name == "Product") {
        document.getElementById("search-filters-section").style.display = "none";
        document.getElementById("meal-categories-section").style.display = "none";
        document.getElementById("all-recipes-section").style.display = "none";
        document.getElementById("products-section").style.display = "block";
        document.getElementById("foodlog-section").style.display = "none";
        document.getElementById("meal-details").style.display = "none";
        document.querySelector("#header h1").textContent = "Product Scanner";
    }

    if (sec_name == "Food") {
        document.getElementById("search-filters-section").style.display = "none";
        document.getElementById("meal-categories-section").style.display = "none";
        document.getElementById("all-recipes-section").style.display = "none";
        document.getElementById("products-section").style.display = "none";
        document.getElementById("foodlog-section").style.display = "block";
        document.getElementById("meal-details").style.display = "none";
        document.querySelector("#header h1").textContent = "Food Log";
        updateFoodLog();
    }

    document.getElementById("sidebar").classList.remove("sidebar-open");
    document.getElementById("sidebar-overlay").classList.remove("active");
}

function B() {
    fetch("https://www.themealdb.com/api/json/v1/1/categories.php")
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            let my_box = document.getElementById("categories-grid");
            my_box.innerHTML = "";
            let c_arr = data.categories;
            for (let i = 0; i < c_arr.length; i++) {
                if (i > 11) {
                    break;  
                }
                let cat_item = c_arr[i];
                let my_div = document.createElement("div");
                my_div.className = "category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group";
                my_div.setAttribute("data-category", cat_item.strCategory);
                
                let html_str = '<div class="flex items-center gap-2.5">' +
                    '<div class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">' +
                    '<i class="fa-solid fa-utensils"></i></div>' +
                    '<div><h3 class="text-sm font-bold text-gray-900">' + cat_item.strCategory + '</h3></div></div>';
                
                my_div.innerHTML = html_str;

                my_div.onclick = function () {
                    let cat_name = this.getAttribute("data-category");
                    getMealsByCategory(cat_name);
                };

                my_box.appendChild(my_div);
            }
        })
        .catch(function (e) {
            console.log("err: " + e);
        });
}

function getMealsByCategory(category_str) {
    let url = "https://www.themealdb.com/api/json/v1/1/filter.php?c=" + category_str;
    fetch(url)
        .then(function (response) {
            return response.json();
        })
        .then(function (json_data) {
            my_meals_arr = json_data.meals;
            if (my_meals_arr == null || my_meals_arr == undefined) {
                my_meals_arr = [];
            }
            showMeals(my_meals_arr);
        });
}

function searchMeals(q_name) {
    fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=" + q_name)
        .then(function (r) {
            return r.json();
        })
        .then(function (d) {
            my_meals_arr = d.meals;
            if (my_meals_arr == null) {
                my_meals_arr = [];
            }
            showMeals(my_meals_arr);
        });
}

function getRandomMeals() {
    let temp_results = [];
    let counter = 0;
    for (let i = 0; i < 12; i++) {
        fetch("https://www.themealdb.com/api/json/v1/1/random.php")
            .then(function (res) {
                return res.json();
            })
            .then(function (data) {
                temp_results.push(data.meals[0]);
                counter = counter + 1;
                if (counter == 12) {
                    my_meals_arr = temp_results;
                    showMeals(my_meals_arr);
                }
            });
    }
}

function showMeals(meals_list) {
    document.getElementById("recipes-count").textContent = "Showing " + meals_list.length + " recipes";
    let main_grid = document.getElementById("recipes-grid");
    main_grid.innerHTML = "";

    if (view_mode_str == "grid") {
        main_grid.className = "grid grid-cols-4 gap-5";
    } else {
        main_grid.className = "grid grid-cols-1 gap-3";
    }

    for (let i = 0; i < meals_list.length; i++) {
        let item = meals_list[i];
        let card_div = document.createElement("div");
        card_div.className = "recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";
        card_div.setAttribute("data-meal-id", item.idMeal);

        card_div.innerHTML = '<div class="relative h-48 overflow-hidden">' +
            '<img class="w-full h-full object-cover" src="' + item.strMealThumb + '" alt="' + item.strMeal + '">' +
            '</div>' +
            '<div class="p-4">' +
            '<h3 class="text-base font-bold text-gray-900 mb-1">' + item.strMeal + '</h3>' +
            '<p class="text-xs text-gray-600 mb-3">Click to see the recipe</p>' +
            '</div>';

        card_div.onclick = function () {
            let m_id = this.getAttribute("data-meal-id");
            A(m_id);
        };

        main_grid.appendChild(card_div);
    }
}

function A(id_val) {
    currentMealId = id_val;
    fetch("https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + id_val)
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            let single_meal = data.meals[0];
            showMealPage(single_meal);

            document.getElementById("search-filters-section").style.display = "none";
            document.getElementById("meal-categories-section").style.display = "none";
            document.getElementById("all-recipes-section").style.display = "none";
            document.getElementById("meal-details").style.display = "block";
            window.scrollTo(0, 0);
        });
}

function showMealPage(meal_obj) {
    let total_ing = 0;
    for (let i = 1; i <= 20; i++) {
        let ing_check = meal_obj["strIngredient" + i];
        if (ing_check != "" && ing_check != null && ing_check != undefined) {
            total_ing = total_ing + 1;
        }
    }

    let calculated_cal = 350 + (total_ing * 30);
    let prot_val = Math.round(calculated_cal * 0.18 / 4);
    let carbs_val = Math.round(calculated_cal * 0.45 / 4);
    let fat_val = Math.round(calculated_cal * 0.3 / 9);

    document.querySelector("#meal-details img").src = meal_obj.strMealThumb;
    document.querySelector("#meal-details h1").textContent = meal_obj.strMeal;
    document.getElementById("hero-servings").textContent = "4 servings";
    document.getElementById("hero-calories").textContent = calculated_cal + " cal/serving";

    let ing_html_code = "";
    for (let k = 1; k <= 20; k++) {
        let ing_name = meal_obj["strIngredient" + k];
        let ing_measure = meal_obj["strMeasure" + k];
        if (ing_name != null && ing_name != "") {
            ing_html_code += '<div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">' +
                '<input type="checkbox" class="ingredient-checkbox w-5 h-5">' +
                '<span class="text-gray-700"><span class="font-medium text-gray-900">' + ing_measure + '</span> ' + ing_name + '</span></div>';
        }
    }
    let ing_containers = document.querySelectorAll("#meal-details .grid.grid-cols-1.md\\:grid-cols-2.gap-3");
    ing_containers[0].innerHTML = ing_html_code;

    let step_array = meal_obj.strInstructions.split("\n");
    let final_steps_html = "";
    let num = 1;
    for (let j = 0; j < step_array.length; j++) {
        if (step_array[j].trim() != "") {
            final_steps_html += '<div class="flex gap-4 p-4 rounded-xl">' +
                '<div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">' + num + '</div>' +
                '<p class="text-gray-700 leading-relaxed pt-2">' + step_array[j] + '</p></div>';
            num++;
        }
    }
    document.querySelectorAll("#meal-details .space-y-4")[0].innerHTML = final_steps_html;

    if (meal_obj.strYoutube != null && meal_obj.strYoutube != "") {
        let video_id = meal_obj.strYoutube.split("v=")[1];
        document.querySelector("#meal-details iframe").src = "https://www.youtube.com/embed/" + video_id;
    }

    let nutrition_box = document.getElementById("nutrition-facts-container");
    nutrition_box.innerHTML = '<p class="text-sm text-gray-500 mb-4">Per serving (not real data, just a guess)</p>' +
        '<div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">' +
        '<p class="text-sm text-gray-600">Calories per serving</p>' +
        '<p class="text-4xl font-bold text-emerald-600">' + calculated_cal + '</p></div>' +
        '<div class="space-y-4">' +
        '<div class="flex items-center justify-between"><span>Protein</span><span class="font-bold">' + prot_val + 'g</span></div>' +
        '<div class="flex items-center justify-between"><span>Carbs</span><span class="font-bold">' + carbs_val + 'g</span></div>' +
        '<div class="flex items-center justify-between"><span>Fat</span><span class="font-bold">' + fat_val + 'g</span></div>' +
        '</div>';

    window.currentMealNutrition = { 
        calories: calculated_cal, 
        protein: prot_val, 
        carbs: carbs_val, 
        fat: fat_val, 
        name: meal_obj.strMeal, 
        image: meal_obj.strMealThumb 
    };
}

function logCurrentMeal() {
    if (window.currentMealNutrition == null || window.currentMealNutrition == undefined) {
        alert("No meal selected!");
        return;
    }
    addToFoodLog(window.currentMealNutrition);
    alert(window.currentMealNutrition.name + " logged successfully!");
}


function searchProducts(search_term) {
    document.getElementById("products-count").textContent = "Searching...";
    let api_url = "https://world.openfoodfacts.org/cgi/search.pl?search_terms=" + search_term + "&search_simple=1&action=process&json=1&page_size=24";

    fetch(api_url)
        .then(function (r) {
            return r.json();
        })
        .then(function (data_obj) {
            allProducts_list = [];
            let p_list = data_obj.products;
            for (let i = 0; i < p_list.length; i++) {
                if (p_list[i].product_name) {
                    allProducts_list.push(p_list[i]);
                }
            }
            showProducts();
        });
}

function searchProductsByCategory(cat_id) {
    fetch("https://world.openfoodfacts.org/cgi/search.pl?tagtype_0=categories&tag_contains_0=contains&tag_0=" + cat_id + "&search_simple=1&action=process&json=1&page_size=24")
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            allProducts_list = [];
            for (let i = 0; i < data.products.length; i++) {
                if (data.products[i].product_name) {
                    allProducts_list.push(data.products[i]);
                }
            }
            showProducts();
        });
}

function lookupBarcode(code_num) {
    fetch("https://world.openfoodfacts.org/api/v0/product/" + code_num + ".json")
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            if (data.status == 1) {
                allProducts_list = [data.product];
            } else {
                allProducts_list = [];
                alert("no product found with that barcode !!");
            }
            showProducts();
        });
}

function showProducts() {
    let p_grid = document.getElementById("products-grid");
    p_grid.innerHTML = "";

    let list_temp = allProducts_list;
    if (selectedGrade != "") {
        let filter_arr = [];
        for (let i = 0; i < list_temp.length; i++) {
            let grade_str = list_temp[i].nutrition_grades;
            if (grade_str == selectedGrade) {
                filter_arr.push(list_temp[i]);
            }
        }
        list_temp = filter_arr;
    }

    document.getElementById("products-count").textContent = list_temp.length + " products found";

    for (let i = 0; i < list_temp.length; i++) {
        let p_item = list_temp[i];
        let c_kcal = 0;
        let c_prot = 0;
        let c_carbs = 0;
        let c_fat = 0;

        if (p_item.nutriments != null) {
            c_kcal = Math.round(p_item.nutriments["energy-kcal_100g"] || 0);
            c_prot = p_item.nutriments.proteins_100g || 0;
            c_carbs = p_item.nutriments.carbohydrates_100g || 0;
            c_fat = p_item.nutriments.fat_100g || 0;
        }

        let card_el = document.createElement("div");
        card_el.className = "product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg cursor-pointer";
        
        let p_img = p_item.image_front_small_url || "";
        let p_brand = p_item.brands || "";
        let p_name = p_item.product_name || "no name";

        card_el.innerHTML = '<div class="relative h-40 bg-gray-100 flex items-center justify-center">' +
            '<img class="w-full h-full object-contain" src="' + p_img + '">' +
            '</div>' +
            '<div class="p-4">' +
            '<p class="text-xs text-emerald-600 font-semibold mb-1">' + p_brand + '</p>' +
            '<h3 class="font-bold text-gray-900 mb-2">' + p_name + '</h3>' +
            '<div class="text-xs text-gray-500 mb-3">' + c_kcal + ' kcal/100g</div>' +
            '<div class="grid grid-cols-4 gap-1 text-center">' +
            '<div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold">' + c_prot.toFixed(1) + 'g</p><p class="text-[10px]">Protein</p></div>' +
            '<div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold">' + c_carbs.toFixed(1) + 'g</p><p class="text-[10px]">Carbs</p></div>' +
            '<div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold">' + c_fat.toFixed(1) + 'g</p><p class="text-[10px]">Fat</p></div>' +
            '<div class="bg-orange-50 rounded p-1.5"><p class="text-xs font-bold">-</p><p class="text-[10px]">Sugar</p></div>' +
            '</div></div>';

        card_el.onclick = function () {
            let check_user = confirm("Log this product to your food log?");
            if (check_user == true) {
                addToFoodLog({ name: "Product", calories: 100, protein: 5, carbs: 10, fat: 3, image: "" });
            }
        };

        p_grid.appendChild(card_el);
    }
}


function getToday() {
    let today_d = new Date();
    let y = today_d.getFullYear();
    let m = today_d.getMonth() + 1;
    let d = today_d.getDate();
    let full_date_str = y + "-" + m + "-" + d;
    return full_date_str;
}

function addToFoodLog(item_obj) {
    let cur_day = getToday();
    if (foodLog[cur_day] == undefined || foodLog[cur_day] == null) {
        foodLog[cur_day] = [];
    }
    foodLog[cur_day].push(item_obj);
    localStorage.setItem("myfoodlog", JSON.stringify(foodLog));

    if (x1 == "Food") {
        updateFoodLog();
    }
}

function updateFoodLog() {
    let today_str = getToday();
    let my_entries = foodLog[today_str];
    if (my_entries == null) {
        my_entries = [];
    }

    document.getElementById("foodlog-date").textContent = new Date().toDateString();

    let sum_cal = 0;
    let sum_prot = 0;
    let sum_carbs = 0;
    let sum_fat = 0;

    for (let i = 0; i < my_entries.length; i++) {
        sum_cal = sum_cal + my_entries[i].calories;
        sum_prot = sum_prot + my_entries[i].protein;
        sum_carbs = sum_carbs + my_entries[i].carbs;
        sum_fat = sum_fat + my_entries[i].fat;
    }

    let all_boxes = document.querySelectorAll("#foodlog-today-section .grid > div");

    if (all_boxes[0]) {
        all_boxes[0].querySelector("span.text-sm.text-gray-500").textContent = Math.round(sum_cal) + " / " + cal_goal + " kcal";
        let pct1 = (sum_cal / cal_goal) * 100;
        all_boxes[0].querySelector(".h-2\\.5").style.width = Math.min(100, pct1) + "%";
    }

    if (all_boxes[1]) {
        all_boxes[1].querySelector("span.text-sm.text-gray-500").textContent = Math.round(sum_prot) + " / " + prot_goal + " g";
        let pct2 = (sum_prot / prot_goal) * 100;
        all_boxes[1].querySelector(".h-2\\.5").style.width = Math.min(100, pct2) + "%";
    }

    if (all_boxes[2]) {
        all_boxes[2].querySelector("span.text-sm.text-gray-500").textContent = Math.round(sum_carbs) + " / " + carb_goal + " g";
        let pct3 = (sum_carbs / carb_goal) * 100;
        all_boxes[2].querySelector(".h-2\\.5").style.width = Math.min(100, pct3) + "%";
    }

    if (all_boxes[3]) {
        all_boxes[3].querySelector("span.text-sm.text-gray-500").textContent = Math.round(sum_fat) + " / " + fat_goal + " g";
        let pct4 = (sum_fat / fat_goal) * 100;
        all_boxes[3].querySelector(".h-2\\.5").style.width = Math.min(100, pct4) + "%";
    }

    let list_box_element = document.getElementById("logged-items-list");
    if (my_entries.length == 0) {
        list_box_element.innerHTML = '<div class="text-center py-8 text-gray-500"><p>No meals logged today</p></div>';
        document.getElementById("clear-foodlog").style.display = "none";
    } else {
        let html_builder = "";
        for (let a = 0; a < my_entries.length; a++) {
            html_builder += '<div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">' +
                '<img src="' + my_entries[a].image + '" class="w-12 h-12 rounded-lg object-cover">' +
                '<div class="flex-1"><p class="font-semibold text-gray-900 text-sm">' + my_entries[a].name + '</p>' +
                '<p class="text-xs text-gray-500">' + Math.round(my_entries[a].calories) + ' kcal</p></div></div>';
        }
        list_box_element.innerHTML = html_builder;
        document.getElementById("clear-foodlog").style.display = "block";
    }

    let days_arr = [];
    let values_arr = [];
    for (let z = 6; z >= 0; z--) {
        let temp_d = new Date();
        temp_d.setDate(temp_d.getDate() - z);
        let key_str = temp_d.getFullYear() + "-" + (temp_d.getMonth() + 1) + "-" + temp_d.getDate();
        
        let day_data = foodLog[key_str];
        if (day_data == null) {
            day_data = [];
        }
        
        let day_sum = 0;
        for (let w = 0; w < day_data.length; w++) {
            day_sum = day_sum + day_data[w].calories;
        }
        days_arr.push(temp_d.toDateString().substring(0, 3));
        values_arr.push(day_sum);
    }

    if (window.Plotly) {
        Plotly.newPlot("weekly-chart", [{
            x: days_arr,
            y: values_arr,
            type: "bar",
            marker: { color: "#10b981" }
        }], { margin: { t: 20 } });
    }
}

function addCustomFood() {
    let f_name = prompt("Food name?");
    if (f_name == null || f_name == "") {
        return;
    }
    let f_cal = prompt("Calories?");
    let parsed_cal = parseInt(f_cal);
    if (isNaN(parsed_cal)) {
        parsed_cal = 0;
    }

    addToFoodLog({
        name: f_name,
        calories: parsed_cal,
        protein: 0,
        carbs: 0,
        fat: 0,
        image: ""
    });
    alert("added!");
}