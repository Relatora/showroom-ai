import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/assistant',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Assistant\AssistantController::index
* @see app/Http/Controllers/Assistant/AssistantController.php:28
* @route '/assistant'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Assistant\AssistantController::ask
* @see app/Http/Controllers/Assistant/AssistantController.php:57
* @route '/assistant/ask'
*/
export const ask = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ask.url(options),
    method: 'post',
})

ask.definition = {
    methods: ["post"],
    url: '/assistant/ask',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Assistant\AssistantController::ask
* @see app/Http/Controllers/Assistant/AssistantController.php:57
* @route '/assistant/ask'
*/
ask.url = (options?: RouteQueryOptions) => {
    return ask.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Assistant\AssistantController::ask
* @see app/Http/Controllers/Assistant/AssistantController.php:57
* @route '/assistant/ask'
*/
ask.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ask.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Assistant\AssistantController::ask
* @see app/Http/Controllers/Assistant/AssistantController.php:57
* @route '/assistant/ask'
*/
const askForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: ask.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Assistant\AssistantController::ask
* @see app/Http/Controllers/Assistant/AssistantController.php:57
* @route '/assistant/ask'
*/
askForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: ask.url(options),
    method: 'post',
})

ask.form = askForm

const assistant = {
    index: Object.assign(index, index),
    ask: Object.assign(ask, ask),
}

export default assistant