document.addEventListener('DOMContentLoaded', () => {
    typeWriter();

    let button = document.querySelector('#get');
    button.addEventListener('click', get2Pokemon);
    let button2 = document.querySelector('#battle');
    button2.addEventListener('click', battlePokemon);

})

//make directions to load like a typewriter
let txt = 'Click "Get Pokémon" to display your fighters. Click "Battle" to start the battle.';
let speed = 30;
let i = 0;
let directions = document.createElement('p');
function typeWriter() {
    let instructions = document.querySelector('#instructions');
    let text = "";
    if (i < txt.length) {
        text += txt.charAt(i);
        directions.innerHTML += text;
        i++;
        setTimeout(typeWriter, speed);
    }
    instructions.appendChild(directions);

}

//function that hides the mystery cards once real pokemon are ready to show
const hideMysteryCards = () => {
    document.querySelector('#load1').style.display = 'none';
    document.querySelector('#load2').style.display = 'none';
}

// object of pokemon types and their corresponding color
const colorTypes = {
    fire: 'orangered',
    water: 'lightskyblue',
    grass: 'greenyellow',
    electric: 'yellow',
    psychic: 'lightcoral',
    steel: 'silver',
    bug: 'rgb(175, 255, 175)',
    fairy: 'pink',
    dark: 'darkgoldenrod',
    flying: 'lavender',
    ghost: 'orchid',
    poison: 'magenta',
    ice: 'lightcyan',
    ground: 'beige',
    rock: 'palegoldenrod',
    dragon: 'plum',
    fighting: 'palevioletred',
    normal: '#A9BF62',

}

//small helper that makes an element with a class and some text
const makeElement = (tag, className, text) => {
    let element = document.createElement(tag);
    element.setAttribute('class', className);
    if (text) element.innerText = text;
    return element;
}

//function that builds one pokemon card (cardNumber is 1 or 2)
const buildCard = (pokemon, cardNumber) => {
    let type = pokemon.types[0].type.name;

    //card background color is based on type
    let card = makeElement('div', 'pokeCard');
    card.setAttribute('id', `pokeCard${cardNumber}`);
    card.style.backgroundColor = colorTypes[type];

    //name on the left, HP on the right
    let header = makeElement('div', 'cardHeader');
    let name = makeElement('h2', 'cardName', pokemon.name);
    name.setAttribute('id', `name${cardNumber}`);
    let hp = makeElement('p', 'cardHp', `HP ${pokemon.stats[0].base_stat}`);
    header.append(name, hp);

    //large artwork, or the small game sprite if the artwork is missing
    let picture = makeElement('img', 'cardPicture');
    let artwork = pokemon.sprites.other?.['official-artwork']?.front_shiny;
    picture.alt = pokemon.name;
    picture.onerror = () => {
        picture.onerror = null;
        picture.src = pokemon.sprites.front_shiny;
    };
    picture.src = artwork || pokemon.sprites.front_shiny;

    let typeRibbon = makeElement('p', 'cardType', `${type} type`);

    //up to 4 moves, each with its power points (PP)
    let moves = makeElement('ul', 'cardMoves');
    pokemon.moves.slice(0, 4).forEach(({ move }) => {
        let row = document.createElement('li');
        let moveName = makeElement('span', 'moveName', move.name.replaceAll('-', ' '));
        let movePP = makeElement('span', 'movePP', 'PP ??');
        row.append(moveName, movePP);
        moves.appendChild(row);

        axios.get(move.url)
            .then((response) => { movePP.innerText = `PP ${response.data.pp}`; })
            .catch((err) => console.log('could not load PP for', move.name, err));
    });

    card.append(header, picture, typeRibbon, moves);
    return card;
}

//function that picks a random pokemon (1 to 809) and gets its data from pokeAPI
const getRandomPokemon = async () => {
    let id = Math.floor(Math.random() * 809) + 1;
    let response = await axios.get(`https://pokeapi.co/api/v2/pokemon/${id}`);
    return response.data;
}

//function that puts a new card on the page, replacing the old one if there is one
const showCard = (pokemon, cardNumber) => {
    let newCard = buildCard(pokemon, cardNumber);
    let oldCard = document.querySelector(`#pokeCard${cardNumber}`);
    if (oldCard) {
        oldCard.replaceWith(newCard);
    } else {
        document.querySelector('.data').appendChild(newCard);
    }
}

// function that gets two new pokemon and shows their cards
const get2Pokemon = async () => {
    let getButton = document.querySelector('#get');
    let battleButton = document.querySelector('#battle');

    //no battling (or asking for more pokemon) until both fighters have loaded
    getButton.disabled = true;
    battleButton.disabled = true;

    try {
        let [pokemon1, pokemon2] = await Promise.all([getRandomPokemon(), getRandomPokemon()]);
        hideMysteryCards();
        showCard(pokemon1, 1);
        showCard(pokemon2, 2);
    } catch (err) {
        console.log('oops, there was an error. please try again', err);
    } finally {
        getButton.disabled = false;
        //if loading failed, the previous pokemon (if any) can still battle
        battleButton.disabled = !document.querySelector('#pokeCard1');
    }
}

//how many results to keep in the recent battles list
const maxBattles = 5;

// function that allow pokemon to "battle" and randomly declares a winner
const battlePokemon = () => {
    let totalHistory = document.querySelector('#battle-info');
    let num = Math.floor(Math.random() * 2);
    let firstPokemon = document.querySelector('#name1').innerText;
    let secondPokemon = document.querySelector('#name2').innerText;
    let result = document.createElement('p');
    let winner = document.createElement('span');
    let loser = document.createElement('span');
    winner.setAttribute('class', 'winner');
    loser.setAttribute('class', 'loser');

    if (num === 0) {
        winner.innerText = firstPokemon;
        loser.innerText = secondPokemon;
    } else {
        winner.innerText = secondPokemon;
        loser.innerText = firstPokemon;
    }
    result.append(winner, ' beat ', loser);

    //newest result goes on top, and the oldest drops off once the list is full
    totalHistory.prepend(result);
    if (totalHistory.children.length > maxBattles) {
        totalHistory.lastElementChild.remove();
    }
    document.querySelector('.battleHistory').style.display = 'block';
}